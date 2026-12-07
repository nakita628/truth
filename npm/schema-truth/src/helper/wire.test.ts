import { describe, expect, it } from 'vite-plus/test'

import { STRINGBOOL_PATTERN } from '../constants/index.js'
import type { JSONSchema } from '../parser/index.js'
import {
  isShadowedWireDefault,
  isWireValueReader,
  mixedWireRead,
  mixedWireTexts,
  shadowedWireMemberComments,
  stringboolPatternText,
} from './wire.js'

describe('stringboolPatternText', () => {
  it('folds a source made only of literal words, digits and plain groups', () => {
    // The fold rewrites every lowercase letter, so an escape (`\s`) or a class (`[a-z]`)
    // in STRINGBOOL_PATTERN would break it; this guard fails before that can ship.
    expect(STRINGBOOL_PATTERN.source).toMatch(/^\^\(\?:[a-z0-9|]+\)\$$/)
    expect(STRINGBOOL_PATTERN.flags).toBe('i')
  })

  it.each([
    'true',
    'TRUE',
    'tRuE',
    '1',
    'Yes',
    'on',
    'Y',
    'ENABLED',
    'false',
    'False',
    '0',
    'nO',
    'OFF',
    'n',
    'Disabled',
    '',
    'maybe',
    'true1',
    ' true',
    'yes\n',
  ])('matches %j exactly when the case-insensitive pattern does', (text) => {
    expect(new RegExp(stringboolPatternText()).test(text)).toBe(STRINGBOOL_PATTERN.test(text))
  })
})

describe('mixedWireTexts (#217)', () => {
  it.each<[readonly unknown[], ReturnType<typeof mixedWireTexts>]>([
    [
      ['none', 1, 2, 'latest'],
      [
        ['1', 1],
        ['2', 2],
      ],
    ],
    [['a', true], [['true', true]]],
    // A text a string member spells is that string.
    [['1', 1, 2], [['2', 2]]],
    [[1, 2], undefined],
    [['a', 'b'], undefined],
    [
      [0, 1, true],
      [
        ['0', 0],
        ['1', 1],
        ['true', true],
      ],
    ],
    [['a', { b: 1 }], undefined],
    [['a', Number.NaN], undefined],
  ])('%j → %j', (values, expected) => {
    expect(mixedWireTexts(values)).toStrictEqual(expected)
  })
})

describe('mixedWireRead (#217)', () => {
  it('reads each text as its member, else the value itself', () => {
    expect(
      mixedWireRead(
        [
          ['1', 1],
          ['true', true],
        ],
        'v',
      ),
    ).toBe('v==="1"?1:v==="true"?true:v')
  })
})

describe('shadowedWireMemberComments (#292)', () => {
  const one =
    '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member'
  const yes =
    '// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member'
  it.each<[JSONSchema, readonly string[]]>([
    [{ type: 'string', enum: ['1', 1, 2] }, [one]],
    [{ enum: ['1', 1] }, [one]],
    [{ enum: ['true', true, 'a'] }, [yes]],
    // `null` is matched apart from the other members.
    [{ type: ['string', 'null'], enum: ['1', 1, null] }, [one]],
    [{ enum: ['none', 1, 2, 'latest'] }, []],
    [{ enum: [1, 2] }, []],
    [{ enum: ['1', '2'] }, []],
    [{ enum: ['1', 1], 'x-coerce': false }, []],
    // Every node is read off the wire, in document order, each member named once.
    [
      {
        type: 'object',
        properties: {
          a: { enum: ['1', 1] },
          b: { type: 'array', items: { enum: ['true', true, '1', 1] } },
        },
      },
      [one, yes],
    ],
    [{ $ref: '#/$defs/Level', $defs: { Level: { enum: ['1', 1] } } }, [one]],
    // A property is read whatever its name.
    [{ properties: { not: { enum: ['1', 1] }, default: { enum: ['true', true] } } }, [one, yes]],
    // No value is read through a `not`, a key check, or data.
    [{ type: 'string', not: { enum: ['1', 1] } }, []],
    [{ type: 'object', propertyNames: { enum: ['1', 1] } }, []],
    [{ type: 'object', examples: [{ enum: ['true', true] }], default: { enum: ['1', 1] } }, []],
    [{ type: 'string', 'x-meta': { enum: ['1', 1] } } as JSONSchema, []],
  ])('%j → %j', (schema, expected) => {
    expect(shadowedWireMemberComments(schema, { paramIn: 'query' })).toStrictEqual(expected)
  })

  it('writes none when the text is no wire text', () => {
    expect(shadowedWireMemberComments({ enum: ['1', 1] }, undefined)).toStrictEqual([])
    expect(
      shadowedWireMemberComments(
        { enum: ['1', 1] },
        { paramIn: 'query', contentType: 'application/json' },
      ),
    ).toStrictEqual([])
  })
})

describe('isShadowedWireDefault (#292)', () => {
  const definitions = {
    Level: { enum: ['1', 1, 2] },
    Alias: { $ref: '#/$defs/Level' },
    Loop: { $ref: '#/$defs/Loop' },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema, boolean]>([
    [{ enum: ['1', 1, 2], default: 1 }, true],
    [{ enum: ['true', true], default: true }, true],
    [{ enum: ['1', 1, null], default: 1 }, true],
    // Through a reference, a chain of them, or an `allOf` or union member.
    [{ $ref: '#/$defs/Level', default: 1 }, true],
    [{ $ref: '#/$defs/Alias', default: 1 }, true],
    [{ allOf: [{ $ref: '#/$defs/Level' }], default: 1 }, true],
    [{ anyOf: [{ type: 'integer' }, { enum: ['1', 1, 2] }], default: 1 }, true],
    [{ oneOf: [{ $ref: '#/$defs/Level' }], default: 1 }, true],
    // A member a text reads as, or the string member, reads back from its text.
    [{ enum: ['1', 1, 2], default: 2 }, false],
    [{ enum: ['1', 1, 2], default: '1' }, false],
    [{ $ref: '#/$defs/Level', default: 2 }, false],
    [{ enum: [1, 2], default: 1 }, false],
    [{ enum: ['1', 1] }, false],
    [{ default: 1 }, false],
    // A reference cycle, or one to nothing, ends the walk.
    [{ $ref: '#/$defs/Loop', default: 1 }, false],
    [{ $ref: '#/$defs/Missing', default: 1 }, false],
  ])('%j → %j', (schema, expected) => {
    expect(isShadowedWireDefault(schema, definitions)).toBe(expected)
  })
})

describe('isWireValueReader (#406)', () => {
  const definitions = {
    Count: { type: 'integer', 'x-coerce': false },
    Alias: { $ref: '#/$defs/Count' },
    Text: { type: 'integer' },
    Loop: { $ref: '#/$defs/Loop' },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema, boolean]>([
    [{ type: 'integer', 'x-coerce': false }, true],
    [{ type: 'integer' }, false],
    // Through a reference, a chain of them, or an `allOf` member.
    [{ $ref: '#/$defs/Count' }, true],
    [{ $ref: '#/$defs/Alias' }, true],
    [{ allOf: [{ type: 'integer', 'x-coerce': false }, { default: 1 }] }, true],
    [{ allOf: [{ $ref: '#/$defs/Count' }] }, true],
    [{ allOf: [{ type: 'integer' }, { default: 1 }] }, false],
    // A `$ref` and an `allOf` are read by what they hold, whatever `x-coerce` sits beside them.
    [{ allOf: [{ type: 'integer' }, { default: 1 }], 'x-coerce': false }, false],
    [{ $ref: '#/$defs/Text', 'x-coerce': false }, false],
    // A reference cycle, or one to nothing, ends the walk.
    [{ $ref: '#/$defs/Loop' }, false],
    [{ $ref: '#/$defs/Missing' }, false],
  ])('%j → %j', (schema, expected) => {
    expect(isWireValueReader(schema, definitions)).toBe(expected)
  })
})
