import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  arrayElementOf,
  collectDefinitions,
  examplesOf,
  isOptionalByKeptDefault,
  itemsSchemaOf,
  requiredMessageOf,
} from './schema.js'

describe('collectDefinitions', () => {
  it('reads definitions and $defs as one map, $defs winning', () => {
    expect(
      collectDefinitions({
        definitions: { A: { type: 'string' }, B: { type: 'number' } },
        $defs: { B: { type: 'boolean' } },
      }),
    ).toStrictEqual({ A: { type: 'string' }, B: { type: 'boolean' } })
  })

  it('is empty for a document without definitions', () => {
    expect(collectDefinitions({ type: 'string' })).toStrictEqual({})
  })
})

describe('itemsSchemaOf', () => {
  it.concurrent.each<[JSONSchema['items'], JSONSchema | undefined]>([
    [{ type: 'string' }, { type: 'string' }],
    [[{ type: 'string' }, { type: 'number' }], { type: 'string' }],
    [[], undefined],
    [true, undefined],
    [false, undefined],
    [undefined, undefined],
  ])('itemsSchemaOf(%j) → %j', (items, expected) => {
    expect(itemsSchemaOf(items)).toStrictEqual(expected)
  })
})

// #640: without `items`, `unevaluatedItems` holds every element nothing else evaluates.
describe('arrayElementOf', () => {
  const line: JSONSchema = { type: 'object', required: ['sku'] }
  it.each<[JSONSchema, JSONSchema | false | undefined]>([
    [{ type: 'array' }, undefined],
    [{ type: 'array', items: { type: 'string' } }, { type: 'string' }],
    [{ type: 'array', items: false }, false],
    [{ type: 'array', items: true, unevaluatedItems: false }, undefined],
    [{ type: 'array', items: { type: 'string' }, unevaluatedItems: false }, { type: 'string' }],
    [{ type: 'array', unevaluatedItems: line }, line],
    [{ type: 'array', unevaluatedItems: false }, false],
    [{ type: 'array', unevaluatedItems: true }, undefined],
    [
      { type: 'array', contains: { type: 'string' }, unevaluatedItems: line },
      { anyOf: [{ type: 'string' }, line] },
    ],
    [{ type: 'array', contains: { type: 'string' }, unevaluatedItems: false }, { type: 'string' }],
    [{ type: 'array', contains: { type: 'string' } }, undefined],
  ])('%j → %j', (schema, expected) => {
    expect(arrayElementOf(schema).schema).toStrictEqual(expected)
  })

  it.each<[JSONSchema, string | undefined]>([
    [{ items: { type: 'string' }, 'x-items-message': 'a', 'x-unevaluatedItems-message': 'b' }, 'a'],
    [{ unevaluatedItems: false, 'x-items-message': 'a', 'x-unevaluatedItems-message': 'b' }, 'b'],
    [{ 'x-items-message': 'a', 'x-unevaluatedItems-message': 'b' }, 'a'],
  ])('%j reports %j', (schema, expected) => {
    expect(arrayElementOf(schema).message).toBe(expected)
  })
})

// The message of a missing key, read through the `$ref` and `allOf` that OpenAPI 3.0 writes
// for a documented property of a referenced type (#627, #635, #637).
describe('requiredMessageOf', () => {
  const definitions = {
    Title: { type: 'string', 'x-required-message': 'Enter a title' },
    Plain: { type: 'string' },
    Loop: { $ref: '#/$defs/Loop' },
  } as const
  it.each<[JSONSchema, string | undefined]>([
    [{ type: 'string', 'x-required-message': 'Enter a body' }, 'Enter a body'],
    [{ type: 'string', 'x-required-message': '' }, undefined],
    [{ type: 'string' }, undefined],
    [{ $ref: '#/$defs/Title' }, 'Enter a title'],
    [{ $ref: '#/$defs/Title', 'x-required-message': 'Own' }, 'Own'],
    [{ allOf: [{ $ref: '#/$defs/Title' }], description: 'D' }, 'Enter a title'],
    [{ allOf: [{ $ref: '#/$defs/Plain' }, { 'x-required-message': 'Member' }] }, 'Member'],
    [{ $ref: '#/$defs/Plain' }, undefined],
    [{ $ref: '#/$defs/Loop' }, undefined],
    [{ $ref: '#/$defs/Missing' }, undefined],
  ])('%j → %j', (schema, expected) => {
    expect(requiredMessageOf(schema, definitions)).toBe(expected)
  })
})

describe('examplesOf', () => {
  it('prefers examples, lifts a single example, and is undefined without either', () => {
    expect(examplesOf({ examples: [1, 2], example: 3 })).toStrictEqual([1, 2])
    expect(examplesOf({ example: 3 })).toStrictEqual([3])
    expect(examplesOf({ example: null })).toStrictEqual([null])
    expect(examplesOf({})).toBeUndefined()
  })
})

describe('isOptionalByKeptDefault (#412)', () => {
  const definitions = { Count: { type: 'integer' } } satisfies { [name: string]: JSONSchema }
  it.concurrent.each<[JSONSchema, boolean]>([
    // A default beside the node counts when it is kept.
    [{ type: 'integer', default: 1 }, true],
    [{ type: 'integer', default: 'abc' }, false],
    [{ type: 'integer' }, false],
    // A default-only `allOf` member stands for the node's default, read against the node.
    [{ allOf: [{ type: 'integer' }, { default: 1 }] }, true],
    [{ allOf: [{ $ref: '#/$defs/Count' }, { default: '3' }] }, true],
    [{ allOf: [{ type: 'integer' }, { default: 'abc' }] }, false],
    // It wins over a default beside the `allOf`, kept or not.
    [{ allOf: [{ type: 'integer' }, { default: 'abc' }], default: 1 }, false],
    [{ allOf: [{ type: 'integer' }, { default: 2 }], default: 'abc' }, true],
    // A `{ type: 'null' }` member makes the node take a `null` default, in a member or beside.
    [{ allOf: [{ type: 'integer' }, { type: 'null' }, { default: null }] }, true],
    [{ allOf: [{ type: 'integer' }, { type: 'null' }], default: null }, true],
    [{ allOf: [{ type: 'integer' }, { default: null }] }, false],
  ])('isOptionalByKeptDefault(%j) → %s', (schema, expected) => {
    expect(isOptionalByKeptDefault(schema, definitions)).toBe(expected)
  })
})
