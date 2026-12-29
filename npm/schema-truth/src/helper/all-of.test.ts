import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  constraintChecks,
  keywordChecks,
  foldAllOfMembers,
  isKeywordOnlyMember,
  keywordsBesideUnion,
} from './all-of.js'

describe('foldAllOfMembers', () => {
  it.concurrent.each<[readonly JSONSchema[], boolean, readonly JSONSchema[]]>([
    [[{ type: 'integer' }, { minimum: 5 }], false, [{ type: 'integer', minimum: 5 }]],
    [[{ type: 'string' }, { maxLength: 10 }], false, [{ type: 'string', maxLength: 10 }]],
    [[{ minimum: 5 }], false, [{ minimum: 5 }]],
    [[{ minimum: 5 }], true, [{ type: 'number', minimum: 5 }]],
    [[{ type: 'integer', minimum: 1 }, { minimum: 5 }], false, [{ type: 'integer', minimum: 5 }]],
    [
      [{ type: 'string', maxLength: 20 }, { maxLength: 10 }],
      false,
      [{ type: 'string', maxLength: 10 }],
    ],
  ])('foldAllOfMembers(%j, %s) → %j', (members, isWire, expected) => {
    expect(foldAllOfMembers(members, isWire)).toStrictEqual(expected)
    expect(isKeywordOnlyMember({ minimum: 5 })).toBe(true)
    expect(isKeywordOnlyMember({ type: 'integer', minimum: 5 })).toBe(false)
  })
})

describe('foldAllOfMembers with both bounds in one member (#69)', () => {
  it.each<[readonly JSONSchema[], readonly JSONSchema[]]>([
    [
      [
        { type: 'number', minimum: 0 },
        { minimum: 10, exclusiveMinimum: 5 },
      ],
      [{ type: 'number', minimum: 10 }],
    ],
    [
      [
        { type: 'number', minimum: 0 },
        { minimum: 3, exclusiveMinimum: 5 },
      ],
      [{ type: 'number', exclusiveMinimum: 5 }],
    ],
    [
      [
        { type: 'number', maximum: 100 },
        { maximum: 10, exclusiveMaximum: 50 },
      ],
      [{ type: 'number', maximum: 10 }],
    ],
    [
      [
        { type: 'number', minimum: 20, exclusiveMinimum: 1 },
        { minimum: 10, exclusiveMinimum: 5 },
      ],
      [{ type: 'number', minimum: 20, exclusiveMinimum: 1 }],
    ],
    [
      [
        { type: 'number' },
        { minimum: 10, exclusiveMinimum: 5, 'x-exclusiveMinimum-message': 'too small' },
      ],
      [{ type: 'number', minimum: 10, 'x-minimum-message': 'too small' }],
    ],
  ])('keeps the stricter bound: %j → %j', (members, expected) => {
    expect(foldAllOfMembers(members, false)).toStrictEqual(expected)
  })
})

describe('foldAllOfMembers replaces one bound and keeps the other (#614)', () => {
  it.each<[readonly JSONSchema[], readonly JSONSchema[]]>([
    [
      [
        {
          type: 'number',
          minimum: 0,
          'x-minimum-message': 'low',
          exclusiveMinimum: -1,
          'x-exclusiveMinimum-message': 'above -1',
          maximum: 9,
          'x-maximum-message': 'high',
        },
        { exclusiveMinimum: 5 },
      ],
      [{ type: 'number', maximum: 9, 'x-maximum-message': 'high', exclusiveMinimum: 5 }],
    ],
    [
      [
        {
          type: 'number',
          minimum: 0,
          'x-minimum-message': 'low',
          maximum: 9,
          'x-maximum-message': 'high',
          exclusiveMaximum: 10,
          'x-exclusiveMaximum-message': 'below 10',
        },
        { maximum: 5 },
      ],
      [{ type: 'number', minimum: 0, 'x-minimum-message': 'low', maximum: 5 }],
    ],
  ])('drops the replaced bound with its messages: %j → %j', (members, expected) => {
    expect(foldAllOfMembers(members, false)).toStrictEqual(expected)
  })
})

describe('foldAllOfMembers keeps a member message (#100)', () => {
  it.each<[readonly JSONSchema[], readonly JSONSchema[]]>([
    [
      [
        { type: 'integer', minimum: 5 },
        { minimum: 5, 'x-minimum-message': 'need 5' },
      ],
      [{ type: 'integer', minimum: 5, 'x-minimum-message': 'need 5' }],
    ],
    [
      [
        { type: 'integer', minimum: 5, 'x-minimum-message': 'own' },
        { minimum: 5, 'x-minimum-message': 'need 5' },
      ],
      [{ type: 'integer', minimum: 5, 'x-minimum-message': 'own' }],
    ],
    [
      [
        { type: 'number', maximum: 9 },
        { maximum: 9, 'x-maximum-message': 'at most 9' },
      ],
      [{ type: 'number', maximum: 9, 'x-maximum-message': 'at most 9' }],
    ],
    [
      [
        { type: 'number', multipleOf: 2 },
        { multipleOf: 2, 'x-multipleOf-message': 'even' },
      ],
      [{ type: 'number', multipleOf: 2, 'x-multipleOf-message': 'even' }],
    ],
    [
      [
        { type: 'string', minLength: 2 },
        { minLength: 2, 'x-minLength-message': 'short' },
      ],
      [{ type: 'string', minLength: 2, 'x-minLength-message': 'short' }],
    ],
    [
      [
        { type: 'string', pattern: '^a' },
        { pattern: '^a', 'x-pattern-message': 'a first' },
      ],
      [{ type: 'string', pattern: '^a', 'x-pattern-message': 'a first' }],
    ],
    [
      [{ type: 'integer' }, { minimum: 5, 'x-error-message': 'bad' }],
      [{ type: 'integer', minimum: 5, 'x-minimum-message': 'bad' }],
    ],
    [
      [{ type: 'string' }, { minLength: 1, maxLength: 3, 'x-error-message': 'bad' }],
      [
        {
          type: 'string',
          minLength: 1,
          'x-minLength-message': 'bad',
          maxLength: 3,
          'x-maxLength-message': 'bad',
        },
      ],
    ],
    [
      [{ minimum: 5, 'x-error-message': 'bad', 'x-minimum-message': 'own' }],
      [{ minimum: 5, 'x-minimum-message': 'own' }],
    ],
    [[{ minimum: 5, 'x-error-message': 'bad' }], [{ minimum: 5, 'x-minimum-message': 'bad' }]],
    [
      [
        { minimum: 5, 'x-error-message': 'a' },
        { maximum: 9, 'x-error-message': 'b' },
      ],
      [
        { minimum: 5, 'x-minimum-message': 'a' },
        { maximum: 9, 'x-maximum-message': 'b' },
      ],
    ],
    [
      [
        { type: 'integer', minimum: 5, 'x-error-message': 'host' },
        { minimum: 5, 'x-minimum-message': 'need 5' },
      ],
      [{ type: 'integer', minimum: 5, 'x-error-message': 'host', 'x-minimum-message': 'need 5' }],
    ],
    [
      [
        { type: 'string', minLength: 2, 'x-error-message': 'host' },
        { minLength: 2, 'x-minLength-message': 'short' },
      ],
      [{ type: 'string', minLength: 2, 'x-error-message': 'host', 'x-minLength-message': 'short' }],
    ],
    [
      [
        { type: 'integer', minimum: 5, 'x-minimum-message': '' },
        { minimum: 5, 'x-minimum-message': 'x' },
      ],
      [{ type: 'integer', minimum: 5, 'x-minimum-message': 'x' }],
    ],
    [
      [{ type: 'string', minLength: 2, 'x-minLength-message': 'at least 2' }, { minLength: 5 }],
      [{ type: 'string', minLength: 5 }],
    ],
    [
      [
        { minimum: 1, 'x-minimum-message': 'a' },
        { minimum: 1, 'x-minimum-message': 'a', maximum: 9, 'x-maximum-message': 'b' },
      ],
      [
        { minimum: 1, 'x-minimum-message': 'a' },
        { minimum: 1, 'x-minimum-message': 'a', maximum: 9, 'x-maximum-message': 'b' },
      ],
    ],
    [
      [
        { minimum: 1, 'x-minimum-message': 'm' },
        { minimum: 5, 'x-minimum-message': 'm' },
      ],
      [{ minimum: 5, 'x-minimum-message': 'm' }],
    ],
    [
      [
        { type: 'number', minimum: 3, exclusiveMinimum: 5, 'x-minimum-message': 'min3' },
        { exclusiveMinimum: 5, 'x-exclusiveMinimum-message': 'ex' },
      ],
      [{ type: 'number', exclusiveMinimum: 5, 'x-exclusiveMinimum-message': 'ex' }],
    ],
    [
      [
        { type: 'integer', multipleOf: 2, 'x-multipleOf-message': 'same' },
        { multipleOf: 3, 'x-multipleOf-message': 'same' },
      ],
      [{ type: 'integer', multipleOf: 6, 'x-multipleOf-message': 'same' }],
    ],
    [
      [
        { type: 'integer', multipleOf: 2, 'x-multipleOf-message': 'even' },
        { multipleOf: 3, 'x-multipleOf-message': 'by 3' },
      ],
      [{ type: 'integer', multipleOf: 6 }],
    ],
  ])('foldAllOfMembers(%j) → %j', (members, expected) => {
    expect(foldAllOfMembers(members, false)).toStrictEqual(expected)
  })
})

describe('constraintChecks reads values as the typed nodes do (#186)', () => {
  // Each check's predicate, run on a value.
  const holds = (schema: JSONSchema, value: unknown) =>
    constraintChecks(schema, 'v').every(({ predicate }) =>
      // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
      Boolean(new Function('v', `return ${predicate}`)(value)),
    )
  it.each<[JSONSchema, unknown, boolean]>([
    // A length counts code points.
    [{ maxLength: 1 }, '😀', true],
    [{ minLength: 2 }, '😀', false],
    // A fractional multipleOf reads past float error.
    [{ multipleOf: 0.1 }, 0.3, true],
    [{ multipleOf: 0.1 }, 0.35, false],
    [{ multipleOf: 0.01 }, 1.15, true],
    [{ multipleOf: 3 }, 9, true],
    [{ multipleOf: 3 }, 10, false],
    // A bigint meets the numeric keywords.
    [{ minimum: 5 }, 4n, false],
    [{ minimum: 5 }, 5n, true],
    [{ exclusiveMaximum: 9 }, 9n, false],
    [{ multipleOf: 3 }, 9_007_199_254_740_993n, true],
    [{ multipleOf: 3 }, 9_007_199_254_740_995n, false],
    // A bigint against a fractional step is read exactly, past 2^53.
    [{ multipleOf: 1.5 }, 2n ** 60n + 1n, false],
    [{ multipleOf: 1.5 }, 3n * 2n ** 60n, true],
    [{ multipleOf: 0.25 }, 7n, true],
    // A step past 1e21 is written as a bigint literal that parses.
    [{ multipleOf: 1e21 }, 2n * 10n ** 21n, true],
    [{ multipleOf: 1e21 }, 10n ** 21n + 1n, false],
    // A step of 16+ significant digits or in e-notation is read exactly for a bigint.
    [{ multipleOf: 39.751504921100555 }, 39_751_504_921_100_555n, true],
    [{ multipleOf: 3e-7 }, 2n ** 60n + 1n, false],
    [{ multipleOf: 3e-7 }, 3n * 2n ** 60n, true],
    // A large number keeps its fraction, as Zod reads it.
    [{ multipleOf: 0.01 }, 1_000_000_000_000.005, false],
    [{ multipleOf: 0.3 }, 30_000_000_000_000.1, false],
    // A negative step has the multiples of its absolute value.
    [{ multipleOf: -3 }, 4, false],
    [{ multipleOf: -3 }, 6, true],
    [{ multipleOf: -3 }, 9n, true],
    // A pattern is built when the check runs.
    [{ pattern: '^a\\nb$' }, 'a\nb', true],
    [{ minimum: 5 }, 'x', true],
  ])('%j on %o → %s', (schema, value, expected) => {
    expect(holds(schema, value)).toBe(expected)
  })

  it('builds a pattern the engine rejects only when the check runs', () => {
    const [check] = constraintChecks({ pattern: '(' }, 'v')
    expect(check?.predicate).toBe(`(typeof v !== 'string' || new globalThis.RegExp("(").test(v))`)
  })

  it('reads Math, Number and RegExp through globalThis, which a schema named after one shadows', () => {
    const [check] = constraintChecks({ multipleOf: 0.1, pattern: '^0' }, 'v')
    // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
    const run = new Function('Math', 'Number', 'RegExp', 'v', `return ${check?.predicate}`)
    expect(run(undefined, undefined, undefined, 0.3)).toBe(true)
    expect(run(undefined, undefined, undefined, '0x')).toBe(true)
  })
})

// #402: a plain `integer` member beside a 64-bit one names the same integer.
describe('foldAllOfMembers beside a 64-bit member', () => {
  const holdsBigint = (member: JSONSchema) =>
    member.format === 'int64' || member.$ref === '#/$defs/Int64'

  it.each<[JSONSchema[], JSONSchema[]]>([
    [
      [
        { type: 'integer', format: 'int64' },
        { type: 'integer', minimum: 0 },
      ],
      [{ type: 'integer', format: 'int64', minimum: 0 }],
    ],
    [
      [{ $ref: '#/$defs/Int64' }, { type: 'integer', minimum: 0 }],
      [{ $ref: '#/$defs/Int64' }, { minimum: 0 }],
    ],
    [[{ $ref: '#/$defs/Int64' }, { type: 'integer' }], [{ $ref: '#/$defs/Int64' }]],
    // A member with more than keywords, or of another type, is left as it is.
    [
      [{ $ref: '#/$defs/Int64' }, { type: 'integer', enum: [1, 2] }],
      [{ $ref: '#/$defs/Int64' }, { type: 'integer', enum: [1, 2] }],
    ],
    [
      [{ $ref: '#/$defs/Int64' }, { type: 'number', minimum: 0 }],
      [{ $ref: '#/$defs/Int64' }, { type: 'number', minimum: 0 }],
    ],
  ])('%j → %j', (members, expected) => {
    expect(foldAllOfMembers(members, false, holdsBigint)).toStrictEqual(expected)
  })

  it('leaves two plain integers as they are', () => {
    const members: JSONSchema[] = [{ type: 'integer' }, { type: 'integer', minimum: 0 }]
    expect(foldAllOfMembers(members, false, holdsBigint)).toStrictEqual(members)
    expect(foldAllOfMembers(members, false)).toStrictEqual(members)
  })
})

describe('foldAllOfMembers on a parameter (#762)', () => {
  const integer: JSONSchema = { type: 'integer' }
  const not3: JSONSchema = { not: { const: 3 } }
  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
  const large: JSONSchema = { if: { minimum: 10 }, then: { multipleOf: 5 } }
  const definitions = { Id: integer } satisfies { readonly [name: string]: JSONSchema }

  it.each<[string, readonly JSONSchema[], readonly JSONSchema[]]>([
    [
      'puts a not and an if on the member that reads the text',
      [not3, integer, large],
      [{ ...integer, ...not3, ...large }],
    ],
    [
      'refuses what either of two nots does',
      [integer, not3, { not: { const: 5 }, 'x-not-message': 'no' }],
      [{ ...integer, not: { anyOf: [{ const: 3 }, { const: 5 }] }, 'x-not-message': 'no' }],
    ],
    [
      'writes an if on a union as what it refuses',
      [{ anyOf: [integer, { type: 'boolean' }] }, large],
      [
        {
          anyOf: [integer, { type: 'boolean' }],
          not: { allOf: [{ minimum: 10 }, { not: { multipleOf: 5 } }] },
        },
      ],
    ],
    [
      'writes the else of a second if so too',
      [
        { ...integer, ...large },
        { if: { maximum: 5 }, else: { maximum: 20 } },
      ],
      [{ ...integer, ...large, not: { not: { anyOf: [{ maximum: 5 }, { maximum: 20 }] } } }],
    ],
    [
      'parts the keywords of a member from its not',
      [integer, { minimum: 2, ...not3 }],
      [{ ...integer, minimum: 2, ...not3 }],
    ],
    ['reads a reference', [{ $ref: '#/$defs/Id' }, not3], [{ ...integer, ...not3 }]],
    [
      'keeps what stands beside a reference',
      [{ $ref: '#/$defs/Id', nullable: true }, not3],
      [{ ...integer, nullable: true, ...not3 }],
    ],
    [
      'writes a not on an object as an if, which sees the keys it does not declare',
      [{ type: 'object' }, { not: { required: ['a'] }, 'x-not-message': 'no' }],
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      [{ type: 'object', if: { required: ['a'] }, then: { type: 'null' }, 'x-then-message': 'no' }],
    ],
    [
      'reads a member that is only an allOf',
      [{ allOf: [integer, not3] }, { minimum: 2 }],
      [{ ...integer, minimum: 2, ...not3 }],
    ],
    ['leaves conditions that nothing reads', [not3, large], [not3, large]],
    [
      'leaves a condition beside two objects',
      [{ type: 'object' }, { type: 'object', required: ['a'] }, not3],
      [{ type: 'object' }, { type: 'object', required: ['a'] }, not3],
    ],
  ])('%s', (_name, members, expected) => {
    expect(foldAllOfMembers(members, true, undefined, definitions)).toStrictEqual(expected)
  })

  it('leaves the members of a body', () => {
    expect(foldAllOfMembers([integer, not3], false, undefined, definitions)).toStrictEqual([
      integer,
      not3,
    ])
  })
})

// A member that reads a number gives a bigint, or the value of a text, so a value beside it is
// compared there.
describe('a const or an enum in a member of its own (#739)', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const isId = (member: JSONSchema) => member.$ref !== undefined || member.format === 'int64'
  const definitions = { Id: id, Small: { ...id, maximum: 3 } }

  it.each<[string, readonly JSONSchema[], boolean, readonly JSONSchema[]]>([
    ['joins an int64', [id, { const: 5 }], false, [{ ...id, const: 5 }]],
    [
      'joins one that is named',
      [{ $ref: '#/$defs/Id' }, { enum: [5] }],
      false,
      [{ ...id, enum: [5] }],
    ],
    [
      'is a condition beside other keywords',
      [{ $ref: '#/$defs/Small' }, { const: 5, 'x-const-message': 'five' }],
      false,
      [
        {
          ...id,
          maximum: 3,
          not: { not: { const: 5, 'x-const-message': 'five' } },
          'x-not-message': 'five',
        },
      ],
    ],
    [
      'joins what a text is read as',
      [{ const: true }, { type: 'boolean' }],
      true,
      [{ type: 'boolean', const: true }],
    ],
    [
      'stays beside a string',
      [{ type: 'string' }, { const: 'a' }],
      true,
      [{ type: 'string' }, { const: 'a' }],
    ],
    [
      'stays beside a number that is sent',
      [{ type: 'integer' }, { const: 5 }],
      false,
      [{ type: 'integer' }, { const: 5 }],
    ],
  ])('%s', (_, members, isWire, expected) => {
    expect(foldAllOfMembers(members, isWire, isId, definitions)).toStrictEqual(expected)
  })
})

describe('a member that only checks a value (#740)', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const isId = (member: JSONSchema) => member.format === 'int64'
  const union: JSONSchema = { anyOf: [id, { type: 'string' }] }

  it.each<[string, readonly JSONSchema[], readonly JSONSchema[]]>([
    [
      'is left out where no value of the type is held',
      [{ type: 'string' }, { minItems: 1, maxLength: 3 }],
      [{ type: 'string', maxLength: 3 }],
    ],
    [
      'leaves no value where its own is of another type',
      [{ type: 'string' }, { const: 1 }],
      [{ not: {} }],
    ],
    [
      'holds null beside a nullable member',
      [{ type: 'string', nullable: true }, { enum: [null] }],
      [{ type: 'string', nullable: true }, { enum: [null] }],
    ],
    [
      'holds a null const beside a member that takes null',
      [{ type: ['string', 'null'] }, { const: null }],
      [{ type: ['string', 'null'] }, { const: null }],
    ],
    [
      'is read on what was sent beside a member that transforms it',
      [union, { minLength: 3, 'x-minLength-message': 'short' }],
      [
        {
          allOf: [union],
          not: { not: { minLength: 3, 'x-minLength-message': 'short' } },
          'x-not-message': 'short',
        },
      ],
    ],
  ])('%s', (_, members, expected) => {
    expect(foldAllOfMembers(members, false, isId, {})).toStrictEqual(expected)
  })
})

describe('a member that only checks an object (#800)', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const isId = (member: JSONSchema) => member.format === 'int64'
  const object: JSONSchema = { type: 'object', properties: { id } }
  const definitions: { readonly [name: string]: JSONSchema } = {
    Needed: { required: ['id'] },
    Loop: { $ref: '#/$defs/Loop' },
  }

  it.each<[JSONSchema]>([
    [{ required: ['id'] }],
    [{ type: 'object', minProperties: 1 }],
    [{ if: { required: ['a'] }, else: { required: ['id'] } }],
    [{ anyOf: [{ required: ['id'] }, { minProperties: 2 }] }],
    [{ $ref: '#/$defs/Needed' }],
  ])('is read on what was sent: %j', (check) => {
    const expected = [{ allOf: [object], not: { not: check } }]
    expect(foldAllOfMembers([object, check], false, isId, definitions)).toStrictEqual(expected)
    expect(foldAllOfMembers([check, object], false, isId, definitions)).toStrictEqual(expected)
  })

  it.each<[JSONSchema]>([
    [{ type: 'object', properties: { a: { type: 'string' } } }],
    [{ type: 'object' }],
    [{ anyOf: [{ required: ['id'] }, { properties: { a: {} } }] }],
    [{ $ref: '#/$defs/Loop' }],
  ])('leaves %j as a member', (member) => {
    expect(foldAllOfMembers([object, member], false, isId, definitions)).toStrictEqual([
      object,
      member,
    ])
  })
})

describe('keywordChecks (#753)', () => {
  it.each<[JSONSchema, readonly (readonly [string, number | string])[]]>([
    [
      { minimum: 1, maximum: 5, multipleOf: -2 },
      [
        ['minimum', 1],
        ['maximum', 5],
        ['multipleOf', 2],
      ],
    ],
    [{ minimum: 1, exclusiveMinimum: true }, [['exclusiveMinimum', 1]]],
    [{ exclusiveMaximum: 5 }, [['exclusiveMaximum', 5]]],
    [
      { minLength: 2, maxLength: 3, pattern: '^a' },
      [
        ['minLength', 2],
        ['maxLength', 3],
        ['pattern', '^a'],
      ],
    ],
    [{ multipleOf: 0 }, []],
  ])('%j holds one check for each keyword', (schema, expected) => {
    const checks = keywordChecks(schema, 'val')
    expect(checks.map(({ keyword, value }) => [keyword, value])).toStrictEqual(expected)
  })
})

describe('a key only a check asks for stays in the object (#816)', () => {
  const seq: JSONSchema = {
    type: 'object',
    properties: { seq: { type: 'integer', format: 'int64' } },
  }
  const keeping = (...keys: readonly string[]): JSONSchema => ({
    type: 'object',
    properties: Object.fromEntries(keys.map((key) => [key, {}])),
  })
  const definitions: { readonly [name: string]: JSONSchema } = { Code: { required: ['code'] } }

  it.each<[JSONSchema, readonly JSONSchema[]]>([
    [{ required: ['code'] }, [seq, keeping('code')]],
    [{ required: ['seq', 'code'] }, [seq, keeping('code')]],
    [{ $ref: '#/$defs/Code' }, [seq, keeping('code')]],
    [{ anyOf: [{ required: ['a'] }, { required: ['b'] }] }, [seq, keeping('a', 'b')]],
    [{ dependentRequired: { seq: ['code'] } }, [seq, keeping('code')]],
    [{ required: ['seq'] }, [seq]],
    [{ required: ['constructor'] }, [seq]],
    [{ minProperties: 1 }, [seq]],
  ])('%j', (check, expected) => {
    const folded = foldAllOfMembers([seq, check], false, undefined, definitions)
    expect(folded).toStrictEqual([{ allOf: expected, not: { not: check } }])
  })

  it('adds none beside a member that keeps the keys it does not declare', () => {
    const open: JSONSchema = { ...seq, additionalProperties: true }
    const check: JSONSchema = { required: ['code'] }
    expect(foldAllOfMembers([open, check], false)).toStrictEqual([
      { allOf: [open], not: { not: check } },
    ])
  })
})

describe('a check of keys a target drops is read on the value that was sent', () => {
  const pet: JSONSchema = { type: 'object', properties: { name: { type: 'string' } } }
  const fold = (check: JSONSchema, isDropping: boolean) =>
    foldAllOfMembers([pet, check], false, undefined, undefined, isDropping)

  it.each<[JSONSchema, readonly JSONSchema[]]>([
    [{ required: ['code'] }, [pet, { type: 'object', properties: { code: {} } }]],
    [{ minProperties: 2 }, [pet]],
    [{ propertyNames: { maxLength: 4 } }, [pet]],
  ])('%j', (check, allOf) => {
    expect(fold(check, true)).toStrictEqual([{ allOf, not: { not: check } }])
    expect(fold(check, false)).toStrictEqual([pet, check])
  })

  it('leaves a required key the object declares as it is', () => {
    expect(fold({ required: ['name'] }, true)).toStrictEqual([pet, { required: ['name'] }])
  })
})

describe('keywordsBesideUnion (#845)', () => {
  const members: readonly JSONSchema[] = [{ type: 'integer' }, { type: 'string' }]

  it.each<[JSONSchema, JSONSchema | undefined]>([
    [{ anyOf: members, maximum: 5 }, { maximum: 5 }],
    [
      {
        oneOf: members,
        type: 'integer',
        minimum: 1,
        maxLength: 3,
        'x-minimum-message': 'one or more',
        'x-error-message': 'a count',
        description: 'how many',
      },
      {
        minimum: 1,
        maxLength: 3,
        'x-minimum-message': 'one or more',
        'x-error-message': 'a count',
      },
    ],
    [{ anyOf: members, minItems: 1, 'x-error-message': 'a count' }, undefined],
    [{ allOf: members, maximum: 5 }, undefined],
    [{ type: 'integer', maximum: 5 }, undefined],
  ])('keywordsBesideUnion(%j) → %j', (schema, expected) => {
    expect(keywordsBesideUnion(schema)).toStrictEqual(expected)
  })
})
