import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { elementRead, onBigints, onReadValue } from './read-value.js'

describe('onReadValue (#724)', () => {
  const small: JSONSchema = { type: 'integer', maximum: 2 }
  const definitions = {
    Small: small,
    Alias: { $ref: '#/$defs/Small' },
    Tree: { type: 'object', properties: { kids: { $ref: '#/$defs/Tree' } } },
  } satisfies { readonly [name: string]: JSONSchema }

  it('gives a schema and its options back where nothing is read from text', () => {
    const schema: JSONSchema = { $ref: '#/$defs/Small' }
    const options = { definitions }
    const [member, memberOptions] = onReadValue(schema, options)
    expect(member).toBe(schema)
    expect(memberOptions).toBe(options)
    expect(onReadValue(schema, undefined)).toStrictEqual([schema, undefined])
  })

  it.each<[string, JSONSchema, JSONSchema]>([
    ['a definition', { $ref: '#/$defs/Small' }, small],
    ['a definition that names another', { items: { $ref: '#/$defs/Alias' } }, { items: small }],
    [
      'a definition with a keyword beside it',
      { $ref: '#/$defs/Small', minimum: 1 },
      { allOf: [small, { minimum: 1 }] },
    ],
    [
      'a property named like a keyword',
      { properties: { default: { $ref: '#/$defs/Small' } } },
      { properties: { default: small } },
    ],
    [
      'no data that looks like a reference',
      { const: { $ref: '#/$defs/Small' } },
      { const: { $ref: '#/$defs/Small' } },
    ],
    [
      'a cycle once',
      { $ref: '#/$defs/Tree' },
      { type: 'object', properties: { kids: { $ref: '#/$defs/Tree' } } },
    ],
  ])('writes out %s in a parameter', (_, schema, expected) => {
    expect(onReadValue(schema, { definitions, paramIn: 'query' })).toStrictEqual([
      expected,
      { definitions },
    ])
  })

  it('keeps the name of an OpenAPI component, which reads a body', () => {
    const schema: JSONSchema = { $ref: '#/components/schemas/Small' }
    expect(onReadValue(schema, { definitions, openapi: true, paramIn: 'path' })).toStrictEqual([
      schema,
      { definitions, openapi: true },
    ])
  })
})

describe('onBigints (#761)', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const two: JSONSchema = { type: 'integer', format: 'bigint', minimum: 2, maximum: 2 }
  const definitions = {
    Id: id,
    Small: { type: 'integer', maximum: 2 },
  } satisfies { readonly [name: string]: JSONSchema }

  it.each<[string, JSONSchema, JSONSchema, JSONSchema]>([
    ['a bound', id, { maximum: 2 }, { type: 'integer', format: 'bigint', maximum: 2 }],
    [
      'an int64, which would be read from a number again',
      id,
      { type: 'integer', format: 'int64', maximum: 2 },
      { type: 'integer', format: 'bigint', maximum: 2 },
    ],
    ['a const, as the range of one value', id, { type: 'integer', const: 2 }, two],
    [
      'an enum, whose other members stay',
      id,
      { enum: [2, 'a'], minimum: 1 },
      {
        allOf: [
          { type: 'integer', format: 'bigint', minimum: 1 },
          { anyOf: [two, { enum: ['a'] }] },
        ],
      },
    ],
    [
      'a const with a schema beside it',
      id,
      { const: 2, not: { const: 2 } },
      { allOf: [{ not: two, type: 'integer', format: 'bigint' }, two] },
    ],
    [
      'a bound, which says nothing of a string the node takes too',
      { type: ['integer', 'string'], format: 'int64' },
      { maximum: 2 },
      {
        anyOf: [
          { type: 'integer', format: 'bigint', maximum: 2 },
          { type: 'string', maximum: 2 },
        ],
      },
    ],
    [
      'the numbers of a list of types, whose strings stay',
      { type: ['integer', 'string'], format: 'int64' },
      { type: ['number', 'string'] },
      { anyOf: [{ type: 'integer', format: 'bigint' }, { type: 'string' }] },
    ],
    [
      'a bound, which says nothing of null',
      { ...id, nullable: true },
      { maximum: 2 },
      { type: ['integer', 'null'], format: 'bigint', maximum: 2 },
    ],
    [
      'a reference, on a node that is one',
      { $ref: '#/$defs/Id' },
      { not: { $ref: '#/$defs/Small' } },
      { not: { type: 'integer', format: 'bigint', maximum: 2 } },
    ],
    [
      'a property and an element',
      { type: 'object', properties: { id, ids: { type: 'array', items: id } } },
      { properties: { id: { const: 2 }, ids: { contains: { const: 2 } }, n: { const: 2 } } },
      { properties: { id: two, ids: { contains: two }, n: { const: 2 } } },
    ],
  ])('reads %s', (_name, node, schema, expected) => {
    expect(onBigints(schema, node, definitions)).toStrictEqual(expected)
  })

  it.each<[string, JSONSchema, JSONSchema]>([
    ['a node with no bigint', { type: 'integer' }, { $ref: '#/$defs/Small' }],
    ['a node read as a number', { type: ['integer', 'number'], format: 'int64' }, { maximum: 2 }],
    ['a schema that says nothing of a number', id, { minLength: 2 }],
    ['a schema of another type', id, { type: 'string', maxLength: 2 }],
    ['a node with a combinator', { ...id, anyOf: [{ minimum: 1 }] }, { maximum: 2 }],
  ])('gives the schema back for %s', (_name, node, schema) => {
    expect(onBigints(schema, node, definitions)).toBe(schema)
  })
})

describe('elementRead (#768)', () => {
  const id: JSONSchema = { type: 'integer', format: 'int64' }
  const count: JSONSchema = { type: 'integer' }

  it.each<[string, JSONSchema, JSONSchema]>([
    ['the items of a list', { items: id }, id],
    ['a prefix and items that read bigints', { prefixItems: [id], items: id }, id],
    ['nothing where the two differ', { prefixItems: [count], items: id }, {}],
    ['nothing for a list of any value', {}, {}],
  ])('is %s', (_name, list, expected) => {
    expect(elementRead(list, undefined)).toStrictEqual(expected)
  })
})
