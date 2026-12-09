import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktypeDefault } from './arktype-default.js'

const definitions = {
  Mode: { type: 'string', enum: ['fast', 'safe'] },
  Loop: { $ref: '#/$defs/Loop' },
} as const satisfies { readonly [name: string]: JSONSchema }

describe('arktypeDefault', () => {
  it.each<[JSONSchema, string]>([
    [{ type: 'integer', default: 1 }, '1'],
    [{ type: 'integer', minimum: 1, maximum: 9, multipleOf: 1, default: 1 }, '1'],
    [{ type: 'number', exclusiveMinimum: 0, default: 0.5 }, '0.5'],
    [{ type: 'integer', format: 'int32', default: 5 }, '5'],
    [{ type: 'integer', format: 'int64', default: 5 }, '5'],
    [{ type: 'string', minLength: 1, maxLength: 5, default: 'guest' }, '"guest"'],
    [{ type: 'boolean', default: false }, 'false'],
    [{ type: ['string', 'null'], default: null }, 'null'],
    [{ type: 'string', nullable: true, default: null }, 'null'],
    [{ type: 'string', enum: ['a', 'b'], default: 'a' }, '"a"'],
    [{ $ref: '#/$defs/Mode', default: 'fast' }, '"fast"'],
    // A default in an `allOf` member of its own is the node's.
    [{ allOf: [{ type: 'integer', minimum: 1 }, { default: 1 }] }, '1'],
    // An array or object is made anew for each value.
    [{ type: 'array', items: { type: 'string' }, maxItems: 2, default: ['a'] }, '() => (["a"])'],
    [
      {
        type: 'object',
        properties: { a: { type: 'integer' } },
        required: ['a'],
        additionalProperties: false,
        default: { a: 1 },
      },
      '() => ({"a":1})',
    ],
    // Annotations and messages say nothing about the value.
    [{ type: 'integer', description: 'd', 'x-error-message': 'm', default: 1 }, '1'],
    [{ default: 3 }, '3'],
    // The default is read against the node first, as in every target.
    [{ type: 'string', default: 1 }, '"1"'],
    [{ type: 'object', additionalProperties: false, default: { a: 1 } }, '() => ({})'],
  ])('writes %j as %s', (schema, expected) => {
    expect(arktypeDefault(schema, definitions, false)).toBe(expected)
  })

  it.each<[JSONSchema]>([
    [{ type: 'integer' }],
    // The node refuses its own default: ArkType would throw where the type is defined.
    [{ type: 'integer', minimum: 5, default: 1 }],
    [{ type: 'integer', maximum: 5, exclusiveMaximum: true, default: 5 }],
    [{ type: 'integer', multipleOf: 2, default: 3 }],
    [{ type: 'integer', format: 'int32', default: 2_147_483_648 }],
    [{ type: 'string', minLength: 3, default: 'x' }],
    [{ type: 'string', maxLength: 1, default: 'xy' }],
    [{ type: 'array', items: { type: 'string' }, minItems: 2, default: ['a'] }],
    [{ type: 'array', items: { type: 'string', minLength: 2 }, default: ['a'] }],
    [{ type: 'object', properties: { a: { type: 'integer', minimum: 2 } }, default: { a: 1 } }],
    [{ type: 'object', required: ['a'], default: {} }],
    [{ $ref: '#/$defs/Mode', default: 'slow' }],
    // A keyword that is not worked out here keeps no default.
    [{ type: 'string', pattern: '^a', default: 'a' }],
    [{ type: 'string', format: 'email', default: 'a@example.com' }],
    [{ anyOf: [{ type: 'string' }, { type: 'integer' }], default: 'a' }],
    [{ type: 'string', 'x-trim': true, default: 'a' }],
    [{ type: 'array', prefixItems: [{ type: 'string' }], default: ['a'] }],
    [{ $ref: '#/$defs/Missing', default: 1 }],
    [{ $ref: '#/$defs/Loop', default: 1 }],
  ])('writes no default for %j', (schema) => {
    expect(arktypeDefault(schema, definitions, false)).toBeUndefined()
  })

  describe('on the string wire', () => {
    it.each<[JSONSchema, string]>([
      [{ type: 'integer', minimum: 1, default: 1 }, '"1"'],
      [{ type: 'number', default: 0.5 }, '"0.5"'],
      [{ type: 'boolean', default: true }, '"true"'],
      [{ type: 'string', enum: ['asc', 'desc'], default: 'asc' }, '"asc"'],
      [{ type: 'integer', format: 'int64', default: 5 }, '"5"'],
    ])('writes %j as the text %s', (schema, expected) => {
      expect(arktypeDefault(schema, definitions, true)).toBe(expected)
    })

    it.each<[JSONSchema]>([
      // A text read two ways has no one spelling.
      [{ type: ['string', 'integer'], default: 1 }],
      [{ type: 'string', enum: ['1', 1], default: '1' }],
      // No exponent: not every reader takes one.
      [{ type: 'number', default: 1e21 }],
      [{ type: 'string', nullable: true, default: null }],
      [{ type: 'array', items: { type: 'string' }, default: ['a'] }],
      [{ type: 'object', default: {} }],
    ])('writes no default for %j', (schema) => {
      expect(arktypeDefault(schema, definitions, true)).toBeUndefined()
    })
  })
})
