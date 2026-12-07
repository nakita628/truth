import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { collectDefinitions, examplesOf, isOptionalByKeptDefault, itemsSchemaOf } from './schema.js'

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
