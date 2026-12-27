import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { untypedChecks, untypedGuard } from './untyped.js'

describe('untypedChecks', () => {
  it('gives the keywords of each type on a schema of that type, with their messages', () => {
    expect(
      untypedChecks({
        minItems: 1,
        items: { type: 'string' },
        'x-minItems-message': 'one at least',
        maxLength: 3,
        minimum: 0,
        description: 'kept on the node',
        default: [],
      }),
    ).toStrictEqual([
      {
        kind: 'array',
        schema: {
          minItems: 1,
          items: { type: 'string' },
          'x-minItems-message': 'one at least',
          type: 'array',
        },
      },
      { kind: 'string', schema: { maxLength: 3, type: 'string' } },
      { kind: 'number', schema: { minimum: 0, type: 'number' } },
    ])
  })

  it.each<[JSONSchema]>([[{ required: ['id'], minItems: 1 }], [{ if: {}, else: {}, minItems: 1 }]])(
    'holds the keywords of a list beside those of an object in %j (#737)',
    (schema) => {
      expect(untypedChecks(schema)).toStrictEqual([
        { kind: 'array', schema: { minItems: 1, type: 'array' } },
      ])
    },
  )

  it.each<[JSONSchema]>([
    [{}],
    [{ description: 'no keyword of one type' }],
    [{ type: 'array', minItems: 1 }],
    [{ $ref: '#/$defs/A', minItems: 1 }],
    [{ const: 1, minimum: 0 }],
    [{ enum: ['a'], minLength: 1 }],
    [{ properties: {}, minItems: 1 }],
    [{ allOf: [{}], minItems: 1 }],
    [{ not: {}, minItems: 1 }],
    [{ 'x-minItems-message': 'a message without its keyword' }],
  ])('has none for %j', (schema) => {
    expect(untypedChecks(schema)).toStrictEqual([])
  })
})

describe('untypedGuard', () => {
  it.each([
    ['array', '!globalThis.Array.isArray(val)'],
    ['string', "typeof val!=='string'"],
    ['number', "typeof val!=='number'"],
  ] as const)('%s → %s', (kind, expected) => {
    expect(untypedGuard(kind, 'val')).toBe(expected)
  })
})
