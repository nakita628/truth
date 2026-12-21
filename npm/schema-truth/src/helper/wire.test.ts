import { describe, expect, it } from 'vite-plus/test'

import { STRINGBOOL_PATTERN } from '../constants/index.js'
import type { JSONSchema } from '../parser/index.js'
import {
  isShadowedWireDefault,
  isWireTextNode,
  mixedWireRead,
  mixedWireTexts,
  shadowedDefaultMember,
  shadowedWireMemberComments,
  STRINGBOOL_PATTERN_TEXT,
  wireContainerDefault,
  wireInputOf,
  mixedBigintRead,
} from './wire.js'

describe('STRINGBOOL_PATTERN_TEXT', () => {
  it('folds a source made only of literal words, digits and plain groups', () => {
    // The fold rewrites every lowercase letter, so an escape (`\s`) or a class (`[a-z]`)
    // in STRINGBOOL_PATTERN would break it; this guard fails before that can ship.
    expect(STRINGBOOL_PATTERN.source).toBe(
      '^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$',
    )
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
    expect(new RegExp(STRINGBOOL_PATTERN_TEXT).test(text)).toBe(STRINGBOOL_PATTERN.test(text))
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

  it("reads a 64-bit enum's number members as the bigints its literals hold (#407)", () => {
    expect(
      mixedWireRead(
        [
          ['-1', -1],
          ['2', 2],
          ['true', true],
          // A fraction has no bigint, and its literal stays a number.
          ['1.5', 1.5],
        ],
        'v',
        true,
      ),
    ).toBe('v==="-1"?-1n:v==="2"?2n:v==="true"?true:v==="1.5"?1.5:v')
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

  it('names a member of a union of consts an earlier member reads past (#409)', () => {
    expect(
      shadowedWireMemberComments(
        { type: 'object', properties: { a: { anyOf: [{ const: '1' }, { const: 1 }] } } },
        { paramIn: 'query' },
      ),
    ).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
    ])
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

describe('wireInputOf (#406)', () => {
  const definitions = {
    Count: { type: 'integer', 'x-coerce': false },
    Alias: { $ref: '#/$defs/Count' },
    Text: { type: 'integer' },
    Nullable: { anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'null' }] },
    Anything: {},
    Loop: { $ref: '#/$defs/Loop' },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema[], string]>([
    // A reader of its own takes text, also one a keyword implies; `x-coerce: false` the value.
    [[{ type: 'integer' }], 'text'],
    [[{ type: 'string', enum: ['a', 1] }], 'text'],
    [[{ minimum: 1 }], 'text'],
    [[{ type: 'integer', 'x-coerce': false }], 'value'],
    // Through a reference, a chain of them, or a combinator's members.
    [[{ $ref: '#/$defs/Text' }], 'text'],
    [[{ $ref: '#/$defs/Count' }], 'value'],
    [[{ $ref: '#/$defs/Alias' }], 'value'],
    [[{ $ref: '#/$defs/Nullable' }], 'value'],
    [[{ allOf: [{ type: 'integer' }, { type: 'integer', 'x-coerce': false }] }], 'value'],
    [[{ oneOf: [{ type: 'integer' }, { type: 'boolean' }] }], 'text'],
    // A `$ref` and a combinator read through what they hold, whatever `x-coerce` sits beside them.
    [[{ allOf: [{ type: 'integer' }], 'x-coerce': false }], 'text'],
    [[{ $ref: '#/$defs/Text', 'x-coerce': false }], 'text'],
    // An array's elements are read by its items, also when the array carries `x-coerce: false`.
    [[{ type: 'array', items: { type: 'integer' } }], 'text'],
    [[{ type: 'array', items: { type: 'integer' }, 'x-coerce': false }], 'text'],
    [[{ type: 'array', items: { type: 'integer', 'x-coerce': false } }], 'value'],
    [[{ type: 'array', prefixItems: [{ type: 'integer' }] }], 'text'],
    [[{ type: 'array' }], 'any'],
    // A tuple's elements are read by its positions and an `unevaluatedItems` schema; the
    // generators read no `items` beside `prefixItems` (#415).
    [
      [
        {
          type: 'array',
          prefixItems: [{ type: 'integer' }],
          items: { type: 'integer', 'x-coerce': false },
        },
      ],
      'text',
    ],
    [
      [
        {
          type: 'array',
          prefixItems: [{ type: 'integer' }],
          unevaluatedItems: { type: 'integer', 'x-coerce': false },
        },
      ],
      'value',
    ],
    // Nodes given the same input: the value when one takes it, else the text when one reads it.
    [[{ type: 'integer' }, { type: 'integer', 'x-coerce': false }], 'value'],
    [[{ type: 'integer' }, { description: 'x' }], 'text'],
    // No reader of its own, a definition that isn't there, or a cycle: anything.
    [[{}], 'any'],
    [[{ description: 'x' }], 'any'],
    [[{ $ref: '#/$defs/Anything' }], 'any'],
    [[{ $ref: '#/$defs/Missing' }], 'any'],
    [[{ $ref: '#/$defs/Loop' }], 'any'],
    [[], 'any'],
  ])('%j → %s', (nodes, expected) => {
    expect(wireInputOf(nodes, definitions)).toBe(expected)
  })
})

describe('wireInputOf with the default known (#415)', () => {
  const definitions = {
    Count: { type: 'integer', 'x-coerce': false },
  } satisfies { readonly [name: string]: JSONSchema }
  const valueOrBoolean: JSONSchema = {
    anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'boolean' }],
  }
  it.each<[JSONSchema[], unknown, string]>([
    // A union reads the default through the first member that takes it as it is written.
    [[valueOrBoolean], true, 'text'],
    [[valueOrBoolean], 1, 'value'],
    [[{ anyOf: [{ $ref: '#/$defs/Count' }, { type: 'boolean' }] }], true, 'text'],
    [[{ anyOf: [{ $ref: '#/$defs/Count' }, { type: 'boolean' }] }], 1, 'value'],
    [[{ anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'null' }] }], 1, 'value'],
    // The string member takes 5 only as `'5'`, so the integer member is the one it is meant for.
    [[{ oneOf: [{ type: 'string' }, { type: 'integer', 'x-coerce': false }] }], 5, 'value'],
    // A definition that isn't there takes anything, and reads nothing known.
    [[{ anyOf: [{ $ref: '#/$defs/Missing' }, { type: 'integer' }] }], 1, 'text'],
    [[{ anyOf: [{ $ref: '#/$defs/Missing' }, { type: 'boolean' }] }], 1, 'any'],
    // Members that take it and read the wire differently leave it to their constraints, which
    // aren't checked here, so the union reads it as its own `x-coerce` says.
    [
      [
        {
          anyOf: [
            { type: 'integer', minimum: 5 },
            { type: 'integer', 'x-coerce': false },
          ],
          'x-coerce': false,
        },
      ],
      1,
      'value',
    ],
    [
      [{ anyOf: [{ type: 'integer', 'x-coerce': false, minimum: 5 }, { type: 'integer' }] }],
      1,
      'text',
    ],
    // One no member takes as it is reaches them all.
    [[valueOrBoolean], 'x', 'value'],
    // Every `allOf` member reads it, a union inside one through the member it is for.
    [[{ allOf: [valueOrBoolean] }], true, 'text'],
    [[{ allOf: [valueOrBoolean, { type: 'integer', 'x-coerce': false }] }], true, 'value'],
    // An array's elements are each read by the position they land on.
    [[{ type: 'array', items: valueOrBoolean }], [true], 'text'],
    [[{ type: 'array', items: valueOrBoolean }], [1, true], 'value'],
    [[{ type: 'array', prefixItems: [{ type: 'integer' }] }], [1, 2], 'text'],
    [
      [
        {
          type: 'array',
          prefixItems: [{ type: 'string' }],
          unevaluatedItems: { type: 'integer', 'x-coerce': false },
        },
      ],
      ['a'],
      'text',
    ],
  ])('%j with %j → %s', (nodes, value, expected) => {
    expect(wireInputOf(nodes, definitions, value)).toBe(expected)
  })
})

describe('shadowedWireMemberComments for a union of consts (#409)', () => {
  const comment = (member: string, text: string, earlier: string) =>
    `// ⚠️ union member ${member} is never read from the wire: its text ${text} reads as the earlier member ${earlier}`
  it.each<[JSONSchema, readonly string[]]>([
    // The first member that reads a text takes it, so the order decides which one is hidden.
    [{ anyOf: [{ const: '1' }, { const: 1 }] }, [comment('1', '"1"', '"1"')]],
    [{ oneOf: [{ const: 1 }, { const: '1' }] }, [comment('"1"', '"1"', '1')]],
    // A boolean reads its spellings, so `true` takes "1"; `null` is read from "null".
    [{ anyOf: [{ const: true }, { const: 1 }] }, [comment('1', '"1"', 'true')]],
    [{ anyOf: [{ const: 'null' }, { const: null }] }, [comment('null', '"null"', '"null"')]],
    [
      { anyOf: [{ const: 'null' }, { const: null, type: 'null' }] },
      [comment('null', '"null"', '"null"')],
    ],
    [
      { anyOf: [{ const: 'none' }, { type: 'null' }, { const: 'null' }] },
      [comment('"null"', '"null"', 'null')],
    ],
    // A member another text still reaches is read: "yes" as `true`, "1.0" as 1, "-0" as 0.
    [{ anyOf: [{ const: 'true' }, { const: true }] }, []],
    [{ anyOf: [{ const: '1' }, { const: 1, type: 'number' }] }, []],
    [{ anyOf: [{ const: '0' }, { const: 0 }] }, []],
    // A repeated member reads as the same value, and `x-coerce: false` takes the value.
    [{ anyOf: [{ const: 1 }, { const: 1 }] }, []],
    [{ anyOf: [{ const: '1' }, { const: 1, 'x-coerce': false }] }, []],
    // A member the walk can't work out ends it: a bare `nullable: true` takes any text, not
    // only "null".
    [{ anyOf: [{ const: '1' }, { const: 1, enum: [1] }] }, []],
    [{ anyOf: [{ nullable: true }, { const: 'null' }] }, []],
    // With `x-coerce: false` on the union, Zod's `oneOf` is an exclusive `z.xor` and ArkType's
    // union is unordered, so no member order decides.
    [{ oneOf: [{ const: '1' }, { const: 1 }], 'x-coerce': false }, []],
    [{ anyOf: [{ const: '1' }, { const: 1 }], 'x-coerce': false }, []],
  ])('%j → %j', (schema, expected) => {
    expect(shadowedWireMemberComments(schema, { paramIn: 'query' })).toStrictEqual(expected)
  })
})

describe('shadowedWireMemberComments for a union with a $ref or one-value enum member (#421)', () => {
  const definitions = {
    One: { const: '1' },
    Num: { const: 1 },
    Alias: { $ref: '#/$defs/One' },
    Single: { enum: [1] },
    Loop: { $ref: '#/$defs/Loop' },
  } satisfies { readonly [name: string]: JSONSchema }
  const comment = (member: string, text: string, earlier: string) =>
    `// ⚠️ union member ${member} is never read from the wire: its text ${text} reads as the earlier member ${earlier}`
  it.each<[JSONSchema, readonly string[]]>([
    // A `$ref` reads as the definition it names, through a chain of them too.
    [{ anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }] }, [comment('1', '"1"', '"1"')]],
    [{ oneOf: [{ const: '1' }, { $ref: '#/$defs/Num' }] }, [comment('1', '"1"', '"1"')]],
    [{ anyOf: [{ $ref: '#/$defs/Alias' }, { const: 1 }] }, [comment('1', '"1"', '"1"')]],
    [{ anyOf: [{ const: '1' }, { $ref: '#/$defs/Single' }] }, [comment('1', '"1"', '"1"')]],
    // A one-value `enum` with no `null` reads as a `const` of that value.
    [{ anyOf: [{ enum: ['1'] }, { const: 1 }] }, [comment('1', '"1"', '"1"')]],
    [{ anyOf: [{ const: 1 }, { type: 'string', enum: ['1'] }] }, [comment('"1"', '"1"', '1')]],
    [{ anyOf: [{ const: '1' }, { type: 'integer', enum: [1] }] }, [comment('1', '"1"', '"1"')]],
    // A cycle or a definition that isn't there ends the walk, and a `$ref` with something
    // beside it that reads, or an enum of more values or with `null`, is no lone const.
    [{ anyOf: [{ $ref: '#/$defs/Loop' }, { const: 1 }] }, []],
    [{ anyOf: [{ $ref: '#/$defs/Missing' }, { const: 1 }] }, []],
    [{ anyOf: [{ $ref: '#/$defs/One', nullable: true }, { const: 1 }] }, []],
    // A `type` beside a `$ref` is read by some generators: an array of `$ref` items is.
    [
      {
        anyOf: [
          { $ref: '#/$defs/One', type: 'array', items: { $ref: '#/$defs/Num' } },
          { const: 1 },
        ],
      },
      [],
    ],
    [{ anyOf: [{ enum: ['1', null] }, { const: 1 }] }, []],
    [{ anyOf: [{ enum: ['1', '2'] }, { const: 1 }] }, []],
  ])('%j → %j', (schema, expected) => {
    expect(shadowedWireMemberComments(schema, { paramIn: 'query', definitions })).toStrictEqual(
      expected,
    )
  })

  it('reads no definition without them', () => {
    expect(
      shadowedWireMemberComments(
        { anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }] },
        { paramIn: 'query' },
      ),
    ).toStrictEqual([])
  })
})

describe('isShadowedWireDefault for a union of consts (#409)', () => {
  const definitions = {
    Union: { anyOf: [{ const: '1' }, { const: 1 }] },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema, boolean]>([
    // The text of the default reads as an earlier member, so it is given as the member.
    [{ anyOf: [{ const: '1' }, { const: 1 }], default: 1 }, true],
    [{ oneOf: [{ const: 'true' }, { const: true }], default: true }, true],
    [{ $ref: '#/$defs/Union', default: 1 }, true],
    [{ anyOf: [{ const: '1' }, { const: null, type: 'null' }, { const: 1 }], default: 1 }, true],
    // A string is the text it is read from, and a text that reads back as the default needs
    // nothing.
    [{ anyOf: [{ const: 1 }, { const: '1' }], default: '1' }, false],
    [{ anyOf: [{ const: '2' }, { const: 1 }], default: 1 }, false],
    [{ anyOf: [{ const: 1 }, { const: 1 }], default: 1 }, false],
    // A hidden 64-bit member takes the default as its bigint (#424).
    [{ anyOf: [{ const: '1' }, { const: 1, format: 'int64' }], default: 1 }, true],
    [{ anyOf: [{ const: 2 }, { const: 1, format: 'int64' }], default: 1 }, false],
  ])('%j → %j', (schema, expected) => {
    expect(isShadowedWireDefault(schema, definitions)).toBe(expected)
  })
})

describe('isShadowedWireDefault for a union with a $ref or one-value enum member (#421)', () => {
  const definitions = {
    One: { const: '1' },
    Num: { const: 1 },
    Union: { anyOf: [{ $ref: '#/$defs/One' }, { enum: [1] }] },
    Loop: { $ref: '#/$defs/Loop' },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema, boolean]>([
    // The text of the default reads as an earlier member, so it is given as the member.
    [{ anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }], default: 1 }, true],
    [{ anyOf: [{ const: '1' }, { $ref: '#/$defs/Num' }], default: 1 }, true],
    [{ anyOf: [{ enum: ['1'] }, { const: 1 }], default: 1 }, true],
    [{ oneOf: [{ const: 'true' }, { enum: [true] }], default: true }, true],
    [{ $ref: '#/$defs/Union', default: 1 }, true],
    // A union the walk can't work out keeps the text.
    [{ anyOf: [{ $ref: '#/$defs/Loop' }, { const: 1 }], default: 1 }, false],
    [{ anyOf: [{ enum: ['1', null] }, { const: 1 }], default: 1 }, false],
  ])('%j → %j', (schema, expected) => {
    expect(isShadowedWireDefault(schema, definitions)).toBe(expected)
  })
})

describe('shadowedWireMemberComments for a union with other members (#423)', () => {
  const definitions = {
    Numbers: { anyOf: [{ const: 1 }, { const: 2 }] },
    Loop: { anyOf: [{ $ref: '#/$defs/Loop' }, { const: 1 }] },
  } satisfies { readonly [name: string]: JSONSchema }
  const comment = (member: string, text: string, earlier: string) =>
    `// ⚠️ union member ${member} is never read from the wire: its text ${text} reads as the earlier ${earlier}`
  it.each<[JSONSchema, readonly string[]]>([
    // A const an earlier const hides is named whatever other members the union holds.
    [
      { anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    [
      { anyOf: [{ const: '1' }, { type: 'integer' }, { const: 1 }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    // A nested union reads what its members read, in their order, through a `$ref` too.
    [
      { anyOf: [{ const: '1' }, { anyOf: [{ const: 1 }, { const: 2 }] }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    [{ oneOf: [{ const: '1' }, { $ref: '#/$defs/Numbers' }] }, [comment('1', '"1"', 'member "1"')]],
    [
      { anyOf: [{ oneOf: [{ const: 'a' }, { const: '1' }] }, { const: 1 }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    // A boolean reads the stringbool spellings, an integer or a number every text of its kind,
    // and a string every text, so each hides a const it reads as another value.
    [{ anyOf: [{ type: 'boolean' }, { const: 1 }] }, [comment('1', '"1"', 'boolean member')]],
    [
      { anyOf: [{ type: 'boolean' }, { const: 'no' }] },
      [comment('"no"', '"no"', 'boolean member')],
    ],
    [{ anyOf: [{ type: 'integer' }, { const: '1' }] }, [comment('"1"', '"1"', 'integer member')]],
    [
      { anyOf: [{ type: 'number' }, { const: '1.5' }] },
      [comment('"1.5"', '"1.5"', 'number member')],
    ],
    [
      { anyOf: [{ type: 'string' }, { const: true }] },
      [comment('true', '"true"', 'string member')],
    ],
    [{ anyOf: [{ type: 'string' }, { const: 1.5 }] }, [comment('1.5', '"1.5"', 'string member')]],
    // A member that reads a const's every text as the same value hides nothing that matters,
    // and one that leaves a text to the const doesn't hide it.
    [{ anyOf: [{ type: 'integer' }, { const: 1 }] }, []],
    [{ anyOf: [{ type: 'number' }, { const: 1 }] }, []],
    [{ anyOf: [{ type: 'boolean' }, { const: true }] }, []],
    [{ anyOf: [{ type: 'string' }, { const: 'a' }] }, []],
    [{ anyOf: [{ type: 'integer' }, { const: 1.5 }] }, []],
    [{ anyOf: [{ type: 'boolean' }, { const: 2 }] }, []],
    // `x-coerce: false` reads no text, except a string's, which is text.
    [{ anyOf: [{ type: 'integer', 'x-coerce': false }, { const: '1' }] }, []],
    [
      { anyOf: [{ type: 'string', 'x-coerce': false }, { const: 1 }] },
      [comment('1', '"1"', 'string member')],
    ],
    // A member that checks more than its type may refuse a text, so a const after it is not
    // worked out, unless a member ahead of it takes the text first.
    [{ anyOf: [{ type: 'integer', minimum: 5 }, { const: '1' }] }, []],
    [{ anyOf: [{ type: 'integer', format: 'int32' }, { const: '1' }] }, []],
    [{ anyOf: [{ type: ['integer', 'boolean'] }, { const: '1' }] }, []],
    [
      { anyOf: [{ const: '1' }, { type: 'integer', minimum: 5 }, { const: 1 }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    // A nested union with `x-coerce: false`, or with something beside it that reads, is no
    // member order to read; a cycle ends the walk.
    [{ anyOf: [{ const: '1' }, { oneOf: [{ const: 1 }], 'x-coerce': false }] }, []],
    [{ anyOf: [{ const: '1' }, { anyOf: [{ const: 1 }], nullable: true }] }, []],
    [{ anyOf: [{ $ref: '#/$defs/Loop' }, { const: '1' }] }, []],
    // A union of no members takes any value, so it takes "1" first.
    [{ anyOf: [{ anyOf: [] }, { const: '1' }, { const: 1 }] }, []],
    // A nested union written in place is read only as the outer union reads it, unless a
    // member ahead of it can't be worked out; a definition is read on its own too.
    [
      { anyOf: [{ type: 'boolean' }, { anyOf: [{ const: '1' }, { const: 1 }] }] },
      [comment('"1"', '"1"', 'boolean member'), comment('1', '"1"', 'boolean member')],
    ],
    [
      { anyOf: [{ type: 'integer', minimum: 5 }, { anyOf: [{ const: '1' }, { const: 1 }] }] },
      [comment('1', '"1"', 'member "1"')],
    ],
    [
      {
        $defs: { Pair: { anyOf: [{ const: '1' }, { const: 1 }] } },
        anyOf: [{ type: 'boolean' }, { $ref: '#/$defs/Pair' }],
      },
      [
        comment('"1"', '"1"', 'boolean member'),
        comment('1', '"1"', 'boolean member'),
        comment('1', '"1"', 'member "1"'),
      ],
    ],
  ])('%j → %j', (schema, expected) => {
    expect(
      shadowedWireMemberComments(schema, {
        paramIn: 'query',
        definitions: { ...definitions, Pair: { anyOf: [{ const: '1' }, { const: 1 }] } },
      }),
    ).toStrictEqual(expected)
  })

  it('reads a nested union on its own where it is met outside the outer union too', () => {
    // A YAML anchor, or a schema built in code, can hold one object in two places.
    const inner: JSONSchema = { anyOf: [{ const: '1' }, { const: 1 }] }
    const schema: JSONSchema = {
      type: 'object',
      properties: { a: { anyOf: [{ type: 'integer' }, inner] }, b: inner },
    }
    expect(shadowedWireMemberComments(schema, { paramIn: 'query' })).toStrictEqual([
      comment('"1"', '"1"', 'integer member'),
      comment('1', '"1"', 'member "1"'),
    ])
  })

  it('reads a definition met again in a union once', () => {
    // Each definition names the next one twice, so reading every one where it is met would
    // take 2^30 readers.
    const chain = Object.fromEntries(
      Array.from({ length: 30 }, (_, i) => [
        `D${i}`,
        { anyOf: [{ $ref: `#/$defs/D${i + 1}` }, { $ref: `#/$defs/D${i + 1}` }] },
      ]),
    )
    const deep = { ...chain, D30: { const: 1 } }
    const union: JSONSchema = { anyOf: [{ const: '1' }, { $ref: '#/$defs/D0' }] }
    expect(
      shadowedWireMemberComments(union, { paramIn: 'query', definitions: deep }),
    ).toStrictEqual([comment('1', '"1"', 'member "1"')])
    expect(isShadowedWireDefault({ ...union, default: 1 }, deep)).toBe(true)
    expect(isShadowedWireDefault({ $ref: '#/$defs/D0', default: 1 }, deep)).toBe(false)
  })
})

describe('isShadowedWireDefault for a union with other members (#423)', () => {
  const definitions = {
    Numbers: { anyOf: [{ const: 1 }, { const: 2 }] },
  } satisfies { readonly [name: string]: JSONSchema }
  it.each<[JSONSchema, boolean]>([
    // The default's text reads as an earlier member, so it is given as the member, whatever
    // else the union holds.
    [{ anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }], default: 1 }, true],
    [{ anyOf: [{ const: '1' }, { anyOf: [{ const: 1 }, { const: 2 }] }], default: 1 }, true],
    [{ anyOf: [{ const: '1' }, { $ref: '#/$defs/Numbers' }], default: 1 }, true],
    [{ anyOf: [{ type: 'boolean' }, { const: 1 }], default: 1 }, true],
    // A const shadows the default of a type member after it: "1" reads as '1', "true" as
    // 'true', and a boolean reads "1" and "0".
    [{ anyOf: [{ const: '1' }, { type: 'integer' }], default: 1 }, true],
    [{ anyOf: [{ const: '1.5' }, { type: 'number' }], default: 1.5 }, true],
    [{ anyOf: [{ const: 'true' }, { type: 'boolean' }], default: true }, true],
    [{ anyOf: [{ const: true }, { type: 'integer' }], default: 1 }, true],
    [{ anyOf: [{ const: false }, { type: 'number' }], default: 0 }, true],
    // A text that reads back as the default needs nothing.
    [{ anyOf: [{ const: '1' }, { type: 'integer' }], default: 2 }, false],
    [{ anyOf: [{ const: true }, { type: 'integer' }], default: 0 }, false],
    [{ anyOf: [{ const: 'true' }, { type: 'boolean' }], default: false }, false],
    [{ anyOf: [{ type: 'integer' }, { const: 1 }], default: 1 }, false],
    [{ anyOf: [{ type: 'number' }, { type: 'integer' }], default: 1 }, false],
    // The union's own default for a type member whose text another type member takes first
    // is given as the value (#435, #439); a member the walk can't work out keeps the text.
    [{ anyOf: [{ type: 'boolean' }, { type: 'integer' }], default: 1 }, true],
    [{ anyOf: [{ type: 'string' }, { type: 'boolean' }], default: false }, true],
    [{ anyOf: [{ type: 'string' }, { type: 'integer' }], default: 5 }, true],
    [{ oneOf: [{ type: 'string', 'x-coerce': false }, { type: 'integer' }], default: 5 }, true],
    [{ anyOf: [{ type: 'string' }, { type: 'integer', minimum: 1 }], default: 5 }, true],
    [{ anyOf: [{ type: 'integer' }, { type: 'string' }], default: 5 }, false],
    [{ anyOf: [{ type: 'boolean' }, { type: 'integer' }], default: 5 }, false],
    [{ anyOf: [{ type: 'string' }, { type: 'integer', format: 'int64' }], default: 5 }, true],
    [{ anyOf: [{ type: 'integer', minimum: 5 }, { const: 1 }], default: 1 }, false],
  ])('%j → %j', (schema, expected) => {
    expect(isShadowedWireDefault(schema, definitions)).toBe(expected)
  })
})

describe('wireContainerDefault: each scalar for the reader at its place (#413, #422, #431)', () => {
  const definitions = {
    Ids: { type: 'array', items: { type: 'integer' } },
  } satisfies { [name: string]: JSONSchema }
  const spelled = (schema: JSONSchema, value: unknown) => {
    const result = wireContainerDefault([schema], value, definitions)
    return result === undefined ? undefined : [result.value, [...result.kinds].sort()]
  }

  it.each<[JSONSchema, unknown, unknown]>([
    // A text reader takes the text, a value reader the value.
    [{ type: 'array', items: { type: 'integer' } }, [1, 2], [['1', '2'], ['text']]],
    [{ type: 'array', items: { type: 'integer', 'x-coerce': false } }, [1], [[1], ['value']]],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'integer', 'x-coerce': false }, { type: 'integer' }],
      },
      [1, 2],
      [
        [1, '2'],
        ['text', 'value'],
      ],
    ],
    // A union element by the member it is for.
    [
      {
        type: 'array',
        items: { anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'boolean' }] },
      },
      [1, true],
      [
        [1, 'true'],
        ['text', 'value'],
      ],
    ],
    // An element whose text another member takes first is given as itself.
    [{ type: 'array', items: { anyOf: [{ const: '1' }, { const: 1 }] } }, [1], [[1], ['value']]],
    [
      { type: 'array', items: { enum: ['1', 1, 2] } },
      [1, 2],
      [
        [1, '2'],
        ['text', 'value'],
      ],
    ],
    // Nested arrays and a `$ref` are followed; strings and `null` stay as they are.
    [
      { type: 'array', items: { type: 'array', items: { type: 'integer' } } },
      [[1], [2]],
      [[['1'], ['2']], ['text']],
    ],
    [{ $ref: '#/$defs/Ids' }, [1], [['1'], ['text']]],
    [{ type: 'array', items: { type: 'string' } }, ['a', null], [['a', null], []]],
    // A position nothing reads leaves the element as it is.
    [
      { type: 'array', prefixItems: [{ type: 'integer' }] },
      [1, 2],
      [
        ['1', 2],
        ['text', 'value'],
      ],
    ],
  ])('%o with %j', (schema, value, expected) => {
    expect(spelled(schema, value)).toStrictEqual(expected)
  })

  it.each<[JSONSchema, unknown, unknown]>([
    // An object's fields by the property that reads each.
    [
      {
        type: 'object',
        properties: { a: { type: 'integer' }, b: { type: 'boolean', 'x-coerce': false } },
      },
      { a: 1, b: true, c: 2 },
      [{ a: '1', b: true, c: 2 }, ['text', 'value']],
    ],
    [
      { type: 'object', additionalProperties: { type: 'integer' } },
      { a: 1 },
      [{ a: '1' }, ['text']],
    ],
    // An `allOf` member reads the field too, and containers nest.
    [
      { allOf: [{ type: 'object', properties: { a: { type: 'integer' } } }, { default: {} }] },
      { a: 1 },
      [{ a: '1' }, ['text']],
    ],
    [
      {
        type: 'object',
        properties: { ids: { $ref: '#/$defs/Ids' }, at: { type: 'object', properties: {} } },
      },
      { ids: [1], at: { x: 1 } },
      [{ ids: ['1'], at: { x: 1 } }, ['text', 'value']],
    ],
    // A name `properties` only inherits reads nothing.
    [{ type: 'object', properties: {} }, { constructor: 1 }, [{ constructor: 1 }, ['value']]],
    // Nothing reads the elements of a node that is no array.
    [{ type: 'integer' }, [1], [[1], ['value']]],
  ])('%o with %j', (schema, value, expected) => {
    expect(spelled(schema, value)).toStrictEqual(expected)
  })

  it.each<[JSONSchema]>([
    [{ anyOf: [{ type: 'array', items: { type: 'integer' } }] }],
    [{ $ref: '#/$defs/Missing' }],
  ])('%o: what reads the default is not known', (schema) => {
    expect(spelled(schema, [1])).toBeUndefined()
  })
})

describe('shadowedDefaultMember: the member a union default is for (#435, #439)', () => {
  const text: JSONSchema = { type: 'string' }
  const flag: JSONSchema = { type: 'boolean' }
  const count: JSONSchema = { type: 'integer' }
  const bounded: JSONSchema = { type: 'integer', minimum: 1 }

  it.each<[readonly JSONSchema[], unknown, JSONSchema | undefined]>([
    [[flag, count], 1, count],
    [[text, count], 5, count],
    [[text, flag], false, flag],
    [[text, bounded], 5, bounded],
    // The default's own member reads its text first.
    [[count, text], 5, undefined],
    [[flag, count], 5, undefined],
    // No member takes the default, or it is no number or boolean.
    [[text, count], 1.5, undefined],
    [[text, count], '5', undefined],
    [[text, count], [5], undefined],
  ])('%j with %j', (members, value, member) => {
    expect(shadowedDefaultMember(members, value, undefined)?.member).toBe(member)
  })

  // #424: a 64-bit member gives a bigint, so it takes the default as one.
  it.each<[JSONSchema, boolean]>([
    [{ type: 'integer', format: 'int64' }, true],
    [{ const: 5, format: 'uint64' }, true],
    [count, false],
  ])('after a string, %j is a bigint member: %j', (member, isBigint) => {
    expect(shadowedDefaultMember([text, member], 5, undefined)).toStrictEqual({
      member,
      value: 5,
      isBigint,
    })
  })
})

describe('isWireTextNode: a node that takes its wire text as it is (#430)', () => {
  const definitions = {
    Word: { type: 'string', minLength: 3 },
    Num: { const: 1 },
    Loop: { anyOf: [{ $ref: '#/$defs/Loop' }, { type: 'string' }] },
  } satisfies { [name: string]: JSONSchema }

  it.each<[JSONSchema, boolean]>([
    [{ type: 'string' }, true],
    [{ const: 'a' }, true],
    [{ enum: ['a', 'b'] }, true],
    [{ $ref: '#/$defs/Word' }, true],
    [{ anyOf: [{ $ref: '#/$defs/Word' }, { const: 'a' }] }, true],
    [{ type: 'integer' }, false],
    [{ enum: ['a', 1] }, false],
    [{ type: ['string', 'null'] }, false],
    [{ type: 'string', nullable: true }, false],
    [{ $ref: '#/$defs/Num' }, false],
    [{ anyOf: [{ $ref: '#/$defs/Word' }, { $ref: '#/$defs/Num' }] }, false],
    [{ $ref: '#/$defs/Missing' }, false],
    [{ $ref: '#/$defs/Loop' }, false],
    [{}, false],
  ])('%j → %j', (schema, expected) => {
    expect(isWireTextNode(schema, definitions)).toBe(expected)
  })
})

describe('mixedBigintRead (#418)', () => {
  it('reads an integer member from its number and from digits no string member spells', () => {
    expect(mixedBigintRead(['none', '7', -1, 2, 7], 'val')).toBe(
      'val===-1?-1n:val===2?2n:val===7?7n:val==="-1"?-1n:val==="2"?2n:val',
    )
  })

  it('leaves a fraction and a boolean to their own literals', () => {
    expect(mixedBigintRead(['a', 1.5, true, 3], 'val')).toBe('val===3?3n:val==="3"?3n:val')
  })

  it.each<[readonly unknown[]]>([[[1, 2]], [['a', 'b']], [['a', 1.5]], [['a', {}]]])(
    'has nothing to read for %j',
    (values) => {
      expect(mixedBigintRead(values, 'val')).toBeUndefined()
    },
  )
})
