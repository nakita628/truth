import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  bigintDefaultLiteral,
  bigintBounds,
  bigintDivisor,
  bigintFormatOf,
  bigintValueLiteral,
  defaultBigintFormat,
  isBigintSchema,
  isWritableBigintDefault,
} from './bigint.js'
import type { BigintSchema } from './bigint.js'

describe('bigintBounds', () => {
  it.concurrent.each<[JSONSchema, BigintSchema]>([
    [
      { type: 'integer', minimum: 0.5, maximum: 2.5 },
      { type: 'integer', minimum: 1, maximum: 2 },
    ],
    [
      { exclusiveMinimum: 0.5, exclusiveMaximum: 2.5 },
      { exclusiveMinimum: 0, exclusiveMaximum: 3 },
    ],
    [
      { minimum: 0.5, exclusiveMinimum: true, maximum: 2.5, exclusiveMaximum: true },
      { minimum: 0, exclusiveMinimum: true, maximum: 3, exclusiveMaximum: true },
    ],
    [{ minimum: Infinity, exclusiveMinimum: true }, {}],
    [
      { multipleOf: 2.5, 'x-multipleOf-message': 'm' },
      { multipleOf: 5, 'x-multipleOf-message': 'm' },
    ],
    [{ multipleOf: 0, 'x-multipleOf-message': 'm' }, {}],
    [{ multipleOf: -2 }, { multipleOf: 2 }],
    [{ multipleOf: 2 ** 60 }, { multipleOf: 2 ** 60 }],
  ])('bigintBounds(%o) -> %o', (schema, expected) => {
    expect(bigintBounds(schema)).toStrictEqual(expected)
  })
})

describe('bigintDivisor', () => {
  it.concurrent.each<[unknown, number | bigint | undefined]>([
    [2, 2],
    [0.5, 1],
    [2.5, 5],
    [1e-7, 1],
    [1.5e-7, 3],
    [2 ** 60, 2 ** 60],
    [1e23, 1e23],
    // 12345678901234567 is above 2^53, so it stays a bigint.
    [1.2345678901234567, 12_345_678_901_234_567n],
    // 12345678901234567 is above 2^53, so it stays a bigint.
    [1.2345678901234567, 12_345_678_901_234_567n],
    [-2, 2],
    [-0.5, 1],
    [1e21, 1e21],
    [0, undefined],
    [Infinity, undefined],
    ['2', undefined],
  ])('bigintDivisor(%o) -> %o', (value, expected) => {
    expect(bigintDivisor(value)).toBe(expected)
  })
})

describe('bigintValueLiteral', () => {
  it.concurrent.each<[number, string]>([
    [5, '5n'],
    [-3, '-3n'],
    [1e21, '1000000000000000000000n'],
    [1.5, '1.5'],
  ])('bigintValueLiteral(%o) -> %s', (value, expected) => {
    expect(bigintValueLiteral(value)).toBe(expected)
  })
})

describe('isWritableBigintDefault', () => {
  it.concurrent.each<[unknown, string | undefined, boolean]>([
    [5, 'bigint', true],
    [1.5, 'bigint', false],
    [1.5, undefined, true],
    ['a', 'int64', true],
  ])('isWritableBigintDefault(%o, %o) -> %o', (value, format, expected) => {
    expect(isWritableBigintDefault(value, format)).toBe(expected)
  })
})

describe('bigintFormatOf', () => {
  const definitions = {
    Big: { type: 'integer', format: 'bigint' },
    Long: { type: 'integer', format: 'int64' },
    Loop: { $ref: '#/$defs/Loop' },
  }
  it.concurrent.each<[JSONSchema, string | undefined]>([
    [{ type: 'integer', format: 'uint64' }, 'uint64'],
    [{ type: 'integer' }, undefined],
    [{ $ref: '#/$defs/Big', default: 5 }, 'bigint'],
    [{ $ref: '#/components/schemas/Long', default: 5 }, 'int64'],
    [{ allOf: [{ $ref: '#/$defs/Long' }], default: 5 }, 'int64'],
    [{ anyOf: [{ $ref: '#/$defs/Long' }, { type: 'null' }], default: 5 }, 'int64'],
    [{ oneOf: [{ $ref: '#/$defs/Long' }, { type: 'string' }] }, undefined],
    [{ oneOf: [{ $ref: '#/$defs/Long' }, { $ref: '#/$defs/Big' }] }, 'int64'],
    [{ type: 'number', format: 'bigint' }, undefined],
    [{ format: 'int64', enum: [1, 2] }, 'int64'],
    [{ type: 'integer', format: 'bigint', enum: [1, 2] }, undefined],
    [{ $ref: '#/$defs/Loop' }, undefined],
    [{ $ref: '#/$defs/Missing' }, undefined],
  ])('bigintFormatOf(%o) -> %s', (schema, expected) => {
    expect(bigintFormatOf(schema, definitions, isBigintSchema)).toBe(expected)
  })
})

describe('bigintDefaultLiteral (#265)', () => {
  const int64 = { type: 'integer', format: 'int64' } as const
  const definitions = { Ids: { type: 'array', items: int64 }, Id: int64 }
  it.each<[JSONSchema, unknown, string | null | undefined]>([
    [{ type: 'array', items: int64 }, [4, 5], '[4n,5n]'],
    [
      { type: 'array', items: { type: 'integer', format: 'bigint' } },
      [4],
      '[globalThis.BigInt(4)]',
    ],
    // A draft-04 list reads every item by its first schema, as the generators emit it.
    [{ type: 'array', items: [int64] }, [4, 5], '[4n,5n]'],
    // A tuple's rest is `unevaluatedItems`; `items` beside a prefix holds nothing.
    [
      { type: 'array', prefixItems: [{ type: 'string' }], unevaluatedItems: int64 },
      ['a', 4],
      '["a",4n]',
    ],
    [{ type: 'array', prefixItems: [{ type: 'string' }], items: int64 }, ['a', 4], undefined],
    [{ type: 'array', items: { type: 'array', items: int64 } }, [[1], [2, 3]], '[[1n],[2n,3n]]'],
    [{ anyOf: [{ type: 'array', items: int64 }, { type: 'null' }] }, [4], '[4n]'],
    [{ allOf: [{ type: 'array', items: int64 }] }, [4], '[4n]'],
    [{ $ref: '#/$defs/Ids' }, [4], '[4n]'],
    [{ type: 'array', items: { $ref: '#/$defs/Id' } }, [4], '[4n]'],
    [{ type: 'array', items: { anyOf: [int64, { type: 'string' }] } }, [4, 'a'], '[4n,"a"]'],
    [
      { type: 'array', items: { type: 'object', properties: { id: int64 } } },
      [{ id: 4 }],
      '[{"id":4n}]',
    ],
    [{ type: 'object', additionalProperties: int64 }, { a: 1 }, '{"a":1n}'],
    [{ type: 'array', items: int64 }, [1.5], null],
    [{ type: 'array', items: { type: 'integer' } }, [4], undefined],
    [{ type: 'array', items: int64 }, 'x', undefined],
  ])('%o with %j → %s', (schema, value, expected) => {
    expect(bigintDefaultLiteral(schema, value, definitions, (v) => JSON.stringify(v))).toBe(
      expected,
    )
  })
})

describe('bigintDefaultLiteral through recursion and allOf (#311 review)', () => {
  const int64 = { type: 'integer', format: 'int64' } as const
  it('reaches the nested elements of a recursive schema', () => {
    const definitions = {
      Tree: {
        type: 'object',
        properties: { id: int64, children: { type: 'array', items: { $ref: '#/$defs/Tree' } } },
      },
    }
    expect(
      bigintDefaultLiteral(
        { $ref: '#/$defs/Tree' },
        { id: 1, children: [{ id: 2, children: [] }] },
        definitions,
        (v) => JSON.stringify(v),
      ),
    ).toBe('{"id":1n,"children":[{"id":2n,"children":[]}]}')
  })

  it('reads a field any shaped allOf member declares', () => {
    expect(
      bigintDefaultLiteral(
        {
          allOf: [
            { type: 'object', properties: { name: { type: 'string' } } },
            { type: 'object', properties: { id: int64 } },
          ],
        },
        { name: 'a', id: 4 },
        undefined,
        (v) => JSON.stringify(v),
      ),
    ).toBe('{"name":"a","id":4n}')
  })

  it('leaves a scalar default to the caller', () => {
    expect(bigintDefaultLiteral(int64, 4, undefined, (v) => JSON.stringify(v))).toBeUndefined()
  })
})

// #401: `['integer', 'number']` is emitted as a number schema, so it is not a bigint one.
describe('isBigintSchema', () => {
  it.each<[JSONSchema, boolean]>([
    [{ type: 'integer', format: 'int64' }, true],
    [{ type: ['integer', 'null'], format: 'int64' }, true],
    [{ type: ['integer', 'string'], format: 'int64' }, true],
    [{ type: ['integer', 'number'], format: 'int64' }, false],
    [{ type: ['number', 'integer'], format: 'int64' }, false],
    [{ type: 'number', format: 'int64' }, false],
  ])('%j → %s', (schema, expected) => {
    expect(isBigintSchema(schema)).toBe(expected)
  })
})

describe('defaultBigintFormat: the bigint a number default is written as (#424)', () => {
  const definitions = {
    Id: { type: 'integer', format: 'int64' },
    Rank: { anyOf: [{ const: 'none' }, { const: 1, format: 'uint64' }] },
  } satisfies { [name: string]: JSONSchema }

  it.each<[JSONSchema, unknown, string | undefined]>([
    // The node's own format, as `bigintFormatOf` finds it.
    [{ type: 'integer', format: 'int64' }, 1, 'int64'],
    [{ $ref: '#/$defs/Id' }, 1, 'int64'],
    // In a mixed union, the member the default is for: the first that takes it as written.
    [{ anyOf: [{ const: '1' }, { const: 1, format: 'int64' }] }, 1, 'int64'],
    [{ anyOf: [{ const: 2 }, { const: 1, format: 'int64' }] }, 1, 'int64'],
    [{ oneOf: [{ type: 'string' }, { type: 'integer', format: 'int64' }] }, 5, 'int64'],
    [{ $ref: '#/$defs/Rank' }, 1, 'uint64'],
    [{ allOf: [{ $ref: '#/$defs/Rank' }] }, 1, 'uint64'],
    [{ anyOf: [{ type: 'number' }, { type: 'integer', format: 'int64' }] }, 5, undefined],
    [{ anyOf: [{ const: 1 }, { const: 1, format: 'int64' }] }, 1, undefined],
    [{ anyOf: [{ const: '1' }, { const: 2, format: 'int64' }] }, 1, undefined],
    // Only a number is written as a bigint.
    [{ anyOf: [{ const: '1' }, { const: 1, format: 'int64' }] }, '1', undefined],
    [{ type: 'integer' }, 1, undefined],
  ])('%j with %j → %j', (schema, value, expected) => {
    expect(defaultBigintFormat(schema, value, definitions)).toBe(expected)
  })
})
