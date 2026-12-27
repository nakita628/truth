import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  checkOnlySplit,
  distributedUnion,
  combinatorWithObjectKeys,
  keepsUnevaluated,
  objectBesideCombinator,
  withHeldObjectType,
} from './additional-beside.js'

describe('objectBesideCombinator (#179)', () => {
  it('splits sibling object keywords into an allOf member that applies to objects', () => {
    expect(
      objectBesideCombinator({
        allOf: [{ type: 'object' }],
        properties: { a: { type: 'string' } },
      }),
    ).toStrictEqual({
      allOf: [
        {
          anyOf: [
            { type: 'string' },
            { type: 'number' },
            { type: 'boolean' },
            { type: 'null' },
            { type: 'array' },
            { type: 'integer', format: 'bigint' },
            { properties: { a: { type: 'string' } }, type: 'object', additionalProperties: true },
          ],
        },
        { allOf: [{ type: 'object' }] },
      ],
    })
  })

  it('keeps the type, the wrappers and the read default on the node', () => {
    expect(
      objectBesideCombinator({
        type: 'object',
        description: 'd',
        default: { a: 'x' },
        required: ['a'],
        'x-required-message': 'need a',
        oneOf: [{ type: 'object' }],
      }),
    ).toStrictEqual({
      description: 'd',
      default: { a: 'x' },
      type: 'object',
      allOf: [
        {
          required: ['a'],
          'x-required-message': 'need a',
          type: 'object',
          additionalProperties: true,
        },
        { oneOf: [{ type: 'object' }] },
      ],
    })
  })

  it.each<JSONSchema>([
    { properties: { a: {} } },
    { allOf: [{ type: 'object' }] },
    { allOf: [{ type: 'object' }], properties: { a: {} }, unevaluatedProperties: false },
  ])('leaves %j as it is', (schema) => {
    expect(objectBesideCombinator(schema)).toBeUndefined()
  })

  it('keeps the other types of a node typed object and string', () => {
    const split = objectBesideCombinator({
      type: ['object', 'string'],
      anyOf: [{ type: 'string' }, { type: 'object' }],
      properties: { a: { type: 'string' } },
    })
    expect(JSON.stringify(split?.allOf?.[0])).toBe(
      '{"anyOf":[{"type":"string"},{"type":"number"},{"type":"boolean"},{"type":"null"},{"type":"array"},{"type":"integer","format":"bigint"},{"properties":{"a":{"type":"string"}},"type":"object","additionalProperties":true}]}',
    )
  })
})

describe('checkOnlySplit (#261)', () => {
  const split = (combinator: JSONSchema) =>
    objectBesideCombinator({ type: 'object', required: ['a'], anyOf: [combinator] })
  it.each<[JSONSchema, boolean]>([
    [{ type: 'object', properties: { id: { type: 'integer', format: 'int64' } } }, true],
    [{ type: 'object', properties: { n: { type: 'string', default: 'x' } } }, true],
    [{ type: 'object', properties: { n: { type: 'string' } } }, false],
    // A value in `enum` or `const` is data, not a schema.
    [{ type: 'object', properties: { n: { enum: [{ default: 1 }] } } }, false],
    // A property named like a keyword is no keyword.
    [{ type: 'object', properties: { default: { type: 'boolean' } } }, false],
    [{ type: 'object', properties: { const: { type: 'integer', format: 'int64' } } }, true],
    [{ type: 'object', properties: { n: { type: 'string', 'x-catch': 'd' } } }, true],
  ])('%o → check only: %s', (combinator, expected) => {
    const parts = split(combinator)
    expect(parts && checkOnlySplit(parts) !== undefined).toBe(expected)
  })
})

describe('checkOnlySplit reads the object member too (#261)', () => {
  it('checks only when the member transforms', () => {
    const parts = objectBesideCombinator({
      type: 'object',
      properties: { id: { type: 'integer', format: 'int64' } },
      oneOf: [{ properties: { kind: { const: 'a' } } }],
    })
    expect(parts && checkOnlySplit(parts) !== undefined).toBe(true)
  })
})

describe('checkOnlySplit on an untyped node (#261)', () => {
  it('merges when neither side transforms, the bigint alternative aside', () => {
    const parts = objectBesideCombinator({
      properties: { a: { type: 'string' } },
      allOf: [{ type: 'object' }],
    })
    expect(parts && checkOnlySplit(parts)).toBeUndefined()
  })

  it('checks only when the combinator coerces', () => {
    const parts = objectBesideCombinator({
      type: 'object',
      required: ['a'],
      allOf: [{ type: 'object', properties: { n: { type: 'number', 'x-coerce': true } } }],
    })
    expect(parts && checkOnlySplit(parts) !== undefined).toBe(true)
  })
})

describe('objectBesideCombinator beside unevaluatedProperties (#321)', () => {
  it('splits the object keywords out and names their keys on the combinator', () => {
    expect(
      objectBesideCombinator({
        type: 'object',
        allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
        properties: { b: { type: 'string' } },
        required: ['b'],
        unevaluatedProperties: false,
        'x-unevaluatedProperties-message': 'no extra keys',
      }),
    ).toStrictEqual({
      type: 'object',
      allOf: [
        {
          properties: { b: { type: 'string' } },
          required: ['b'],
          type: 'object',
          additionalProperties: true,
        },
        {
          allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
          unevaluatedProperties: false,
          'x-unevaluatedProperties-message': 'no extra keys',
          properties: { b: {} },
        },
      ],
    })
  })

  it('keeps patternProperties with the combinator, which reads them beside it', () => {
    expect(
      objectBesideCombinator({
        type: 'object',
        allOf: [{ type: 'object' }],
        patternProperties: { '^x-': { type: 'string' } },
        required: ['b'],
        unevaluatedProperties: false,
      }),
    ).toStrictEqual({
      type: 'object',
      allOf: [
        { required: ['b'], type: 'object', additionalProperties: true },
        {
          allOf: [{ type: 'object' }],
          patternProperties: { '^x-': { type: 'string' } },
          unevaluatedProperties: false,
        },
      ],
    })
  })

  it.each<JSONSchema>([
    // Only the names are left, which the node already reads.
    { allOf: [{ type: 'object' }], properties: { b: {} }, unevaluatedProperties: false },
    {
      allOf: [{ type: 'object' }],
      patternProperties: { '^x-': { type: 'string' } },
      unevaluatedProperties: false,
    },
    // A key a dependentSchemas member evaluates cannot be named on the combinator.
    {
      allOf: [{ type: 'object' }],
      required: ['b'],
      dependentSchemas: { b: { properties: { c: {} } } },
      unevaluatedProperties: false,
    },
  ])('leaves %j as it is', (schema) => {
    expect(objectBesideCombinator(schema)).toBeUndefined()
  })
})

describe('objectBesideCombinator narrowToObjects (#321)', () => {
  const schema: JSONSchema = {
    oneOf: [{ type: 'object' }, { $ref: '#/$defs/B' }],
    properties: { a: { type: 'string' } },
  }
  const member = {
    properties: { a: { type: 'string' } },
    type: 'object',
    additionalProperties: true,
  }

  it('gives an object member with no alternatives when the combinator takes only objects', () => {
    expect(
      objectBesideCombinator(schema, { B: { type: 'object' } }, true)?.allOf?.[0],
    ).toStrictEqual(member)
  })

  it.each<[string, { [key: string]: JSONSchema }, JSONSchema?]>([
    ['a member that is nullable', { B: { type: 'object', nullable: true } }],
    [
      'a reference with nullable beside it',
      { B: { type: 'object' } },
      { ...schema, oneOf: [{ type: 'object' }, { $ref: '#/$defs/B', nullable: true }] },
    ],
    ['a member that is not an object', { B: { type: 'string' } }],
    ['a reference it cannot read', {}],
  ])('keeps the alternatives for %s', (_, definitions, node = schema) => {
    expect(
      objectBesideCombinator(node, definitions, true)?.allOf?.[0]?.anyOf?.at(-1),
    ).toStrictEqual(member)
  })

  it('keeps the alternatives unless asked', () => {
    expect(
      objectBesideCombinator(schema, { B: { type: 'object' } })?.allOf?.[0]?.anyOf,
    ).toStrictEqual([
      { type: 'string' },
      { type: 'number' },
      { type: 'boolean' },
      { type: 'null' },
      { type: 'array' },
      { type: 'integer', format: 'bigint' },
      { properties: { a: { type: 'string' } }, type: 'object', additionalProperties: true },
    ])
  })
})

describe('objectBesideCombinator narrowToObjects beside unevaluatedProperties (#321)', () => {
  it('leaves the node as it is when the combinator takes other values too', () => {
    expect(
      objectBesideCombinator(
        {
          allOf: [{ properties: { a: { type: 'string' } } }],
          properties: { b: { type: 'string' } },
          required: ['b'],
          unevaluatedProperties: false,
        },
        undefined,
        true,
      ),
    ).toBeUndefined()
  })
})

describe('combinatorWithObjectKeys (#321)', () => {
  it('leaves out a key a member declares, which keeps its own field', () => {
    const split = objectBesideCombinator({
      type: 'object',
      allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
      properties: { a: { maxLength: 3 }, b: { type: 'string' } },
      required: ['a', 'b'],
      unevaluatedProperties: false,
    })
    expect(split && combinatorWithObjectKeys(split)?.allOf?.at(-1)).toStrictEqual({
      type: 'object',
      properties: { b: { type: 'string' } },
      required: ['b'],
    })
  })
})

describe('keepsUnevaluated (#321)', () => {
  it.each<[JSONSchema, boolean]>([
    [{ allOf: [{ type: 'object' }], required: ['b'], unevaluatedProperties: false }, true],
    [{ allOf: [{ type: 'object' }], required: ['b'], unevaluatedProperties: true }, false],
    // Read beside a oneOf too (#381).
    [{ oneOf: [{ type: 'object' }], required: ['b'], unevaluatedProperties: false }, true],
  ])('%j -> %s', (schema, expected) => {
    const split = objectBesideCombinator(schema)
    expect(split && keepsUnevaluated(split)).toBe(expected)
  })
})

describe('withHeldObjectType (#738)', () => {
  const anyOf: readonly JSONSchema[] = [{ required: ['id'] }, { required: ['slug'] }]
  const definitions = { A: { type: 'object' } } as const

  it.each<[JSONSchema]>([
    [{ type: 'object', anyOf }],
    [{ type: ['object', 'null'], anyOf }],
    [{ type: 'object', allOf: [{ required: ['id'] }] }],
    [{ type: 'object', oneOf: [{ $ref: '#/$defs/A' }, { type: 'string' }] }],
  ])('names no key where the combinator takes another type: %j', (schema) => {
    expect(withHeldObjectType(schema, definitions)).toStrictEqual({ ...schema, properties: {} })
  })

  it.each<[JSONSchema]>([
    [{ type: 'object' }],
    [{ anyOf }],
    [{ type: ['object', 'string'], anyOf }],
    [{ type: 'object', properties: { a: {} }, anyOf }],
    [{ type: 'object', oneOf: [{ $ref: '#/$defs/A' }, { properties: { a: {} } }] }],
    [{ type: 'object', allOf: [{ $ref: '#/$defs/A' }, { required: ['id'] }] }],
    [{ type: 'object', oneOf: [{ $ref: '#/$defs/Missing' }] }],
    [{ type: 'object', nullable: true, anyOf: [{ type: 'object' }, { type: 'null' }] }],
  ])('leaves %j as it is', (schema) => {
    expect(withHeldObjectType(schema, definitions)).toStrictEqual(schema)
  })
})

describe('an int64 beside a combinator stays in the output', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const own: JSONSchema = { type: 'object', properties: { id }, required: ['id'] }
  const text: JSONSchema = { type: 'string' }
  const other: JSONSchema = { type: 'object', properties: { a: text } }

  it.each<[JSONSchema, readonly JSONSchema[]]>([
    [{ allOf: [other] }, [own, other]],
    [{ anyOf: [other] }, [own, { anyOf: [other] }]],
    [
      { allOf: [other], not: { required: ['z'] } },
      [own, { allOf: [other], not: { required: ['z'] } }],
    ],
  ])('merges with %j', (combinator, allOf) => {
    const split = objectBesideCombinator({ ...own, ...combinator })
    expect(split).toStrictEqual({ type: 'object', allOf })
    expect(split && checkOnlySplit(split)).toBeUndefined()
  })

  it.each<[JSONSchema]>([
    [{ allOf: [{ type: 'object', properties: { id: { type: 'integer' } } }] }],
    [{ allOf: [{ type: 'object', properties: { a: text }, required: ['id'] }] }],
    [{ allOf: [{ type: 'object', additionalProperties: true, properties: { a: text } }] }],
    [{ anyOf: [other, { required: ['b'] }] }],
  ])('is only checked beside %j, whose output cannot merge', (combinator) => {
    const split = objectBesideCombinator({ ...own, ...combinator })
    expect(split && checkOnlySplit(split) !== undefined).toBe(true)
  })

  it.each<[readonly JSONSchema[], JSONSchema | undefined]>([
    [[own, { anyOf: [other] }], { anyOf: [{ allOf: [own, other] }] }],
    [[{ oneOf: [other], title: 'T' }, own], { title: 'T', oneOf: [{ allOf: [own, other] }] }],
    [[own, { anyOf: [{ type: 'object', properties: { id } }] }], undefined],
    [[own, { anyOf: [other, text] }], undefined],
    [[own, other], undefined],
  ])('distributes the union of %j', (members, expected) => {
    expect(distributedUnion(members, undefined)).toStrictEqual(expected)
  })
})
