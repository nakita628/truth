import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { onReadValue } from './read-value.js'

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
