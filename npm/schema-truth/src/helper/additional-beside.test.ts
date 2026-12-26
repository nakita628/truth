import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  additionalBesideCombinator,
  hasNotBesideCombinator,
  isReadAsSent,
  untypedObjectChecks,
} from './additional-beside.js'

describe('additionalBesideCombinator (#138)', () => {
  it('holds the keys the node leaves to additionalProperties beside an allOf', () => {
    const schema: JSONSchema = {
      allOf: [{ type: 'object' }],
      properties: { a: { type: 'string' } },
      patternProperties: { '^x': { type: 'number' } },
      additionalProperties: false,
    }
    expect(additionalBesideCombinator(schema)).toStrictEqual({
      allOf: [
        {
          allOf: [{ type: 'object' }],
          properties: { a: { type: 'string' } },
          patternProperties: { '^x': { type: 'number' } },
        },
        {
          anyOf: [
            { not: { type: 'object' } },
            {
              allOf: [{ type: 'object' }],
              properties: { a: {} },
              patternProperties: { '^x': {} },
              unevaluatedProperties: false,
            },
          ],
        },
      ],
    })
  })

  it('leaves out an unevaluatedProperties that additionalProperties shadows', () => {
    const schema: JSONSchema = {
      type: 'object',
      allOf: [{ properties: { a: {} } }],
      additionalProperties: false,
      unevaluatedProperties: false,
      'x-unevaluatedProperties-message': 'closed',
    }
    expect(additionalBesideCombinator(schema)).toStrictEqual({
      type: 'object',
      allOf: [
        {
          type: 'object',
          allOf: [{ properties: { a: {} } }],
        },
        {
          anyOf: [
            { not: { type: 'object' } },
            {
              allOf: [{ type: 'object' }],
              unevaluatedProperties: false,
              'x-unevaluatedProperties-message': 'closed',
            },
          ],
        },
      ],
    })
  })

  it('keeps the default, fallbacks and metadata on the whole node', () => {
    const schema: JSONSchema = {
      allOf: [{ type: 'object' }],
      default: {},
      description: 'box',
      'x-catch': {},
      additionalProperties: false,
    }
    expect(additionalBesideCombinator(schema)).toStrictEqual({
      default: {},
      description: 'box',
      'x-catch': {},
      allOf: [
        { allOf: [{ type: 'object' }] },
        {
          anyOf: [
            { not: { type: 'object' } },
            { allOf: [{ type: 'object' }], unevaluatedProperties: false },
          ],
        },
      ],
    })
  })

  it.each<[string, JSONSchema, unknown]>([
    [
      'a null default on a nullable node',
      {
        type: ['object', 'null'],
        allOf: [{ type: 'object' }],
        additionalProperties: false,
        default: null,
      },
      null,
    ],
    [
      'a default an allOf member carries',
      { allOf: [{ type: 'object' }, { default: {} }], additionalProperties: false },
      {},
    ],
    [
      'an undeclared key additionalProperties takes',
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        allOf: [{ type: 'object' }],
        additionalProperties: { type: 'number' },
        default: { a: 'x', n: 1 },
      },
      { a: 'x', n: 1 },
    ],
  ])('keeps %s on the whole node', (_, schema, value) => {
    const split = additionalBesideCombinator(schema)
    expect(split?.default).toStrictEqual(value)
    expect(split?.allOf?.[0]?.allOf?.some((member) => member.default !== undefined)).toBe(false)
  })

  it.each<[string, JSONSchema]>([
    ['no combinator', { type: 'object', additionalProperties: false }],
    ['additionalProperties: true', { anyOf: [{ type: 'object' }], additionalProperties: true }],
    ['additionalProperties: {}', { allOf: [{ type: 'object' }], additionalProperties: {} }],
    ['no additionalProperties', { oneOf: [{ type: 'object' }] }],
  ])('leaves a node with %s alone', (_, schema) => {
    expect(additionalBesideCombinator(schema)).toBeUndefined()
  })
})

describe('untypedObjectChecks (#375)', () => {
  it('is one check under the node message with no per-keyword message', () => {
    expect(
      untypedObjectChecks({ minProperties: 1, maxProperties: 2, 'x-error-message': 'bad' }),
    ).toStrictEqual([
      { schema: { minProperties: 1, maxProperties: 2, type: 'object' }, message: 'bad' },
    ])
  })

  it('is one check for each keyword once one has a message of its own', () => {
    expect(
      untypedObjectChecks({
        minProperties: 1,
        dependentRequired: { a: ['b'] },
        'x-minProperties-message': 'need one',
        'x-error-message': 'bad',
      }),
    ).toStrictEqual([
      { schema: { type: 'object', minProperties: 1 }, message: 'need one' },
      { schema: { type: 'object', dependentRequired: { a: ['b'] } }, message: 'bad' },
    ])
  })

  it('checks then and else apart, each under its message, else x-if-message', () => {
    const condition = { required: ['k'] }
    expect(
      untypedObjectChecks({
        if: condition,
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { required: ['t'] },
        else: { required: ['e'] },
        'x-if-message': 'branch',
        'x-else-message': 'else',
      }),
    ).toStrictEqual([
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      { schema: { type: 'object', if: condition, then: { required: ['t'] } }, message: 'branch' },
      { schema: { type: 'object', if: condition, else: { required: ['e'] } }, message: 'else' },
    ])
  })

  it('reads an empty message as none, and takes the node message it is given', () => {
    expect(
      untypedObjectChecks({ minProperties: 1, 'x-minProperties-message': '' }, 'props'),
    ).toStrictEqual([
      {
        schema: { minProperties: 1, 'x-minProperties-message': '', type: 'object' },
        message: 'props',
      },
    ])
  })
})

describe('additionalBesideCombinator, for a key check that reads the input (#333)', () => {
  it('writes the key member alone, its own schema taking any value', () => {
    expect(
      additionalBesideCombinator(
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          additionalProperties: { type: 'integer' },
          oneOf: [{ required: ['a'] }, { required: ['b'] }],
        },
        undefined,
        'input',
      ),
    ).toStrictEqual({
      type: 'object',
      allOf: [
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          oneOf: [{ required: ['a'] }, { required: ['b'] }],
        },
        {
          allOf: [{ anyOf: [{ not: { type: 'object' } }, { type: 'object' }] }],
          properties: { a: {} },
          unevaluatedProperties: { type: 'integer' },
        },
      ],
    })
  })

  it('reports x-additionalProperties-message, else the x-error-message of the node', () => {
    const node = {
      additionalProperties: false,
      allOf: [{ type: 'object' }],
      'x-error-message': 'bad',
    } as const
    expect(
      additionalBesideCombinator(node, undefined, 'input')?.allOf?.[1]?.[
        'x-unevaluatedProperties-message'
      ],
    ).toBe('bad')
    expect(
      additionalBesideCombinator(
        { ...node, 'x-additionalProperties-message': 'no extras' },
        undefined,
        'input',
      )?.allOf?.[1]?.['x-unevaluatedProperties-message'],
    ).toBe('no extras')
    // Where the member sits in a union, the node's message is the union's to report.
    expect(
      additionalBesideCombinator(node)?.allOf?.[1]?.anyOf?.[1]?.['x-unevaluatedProperties-message'],
    ).toBeUndefined()
  })
})

// Whether a check after the schema sees the value a check ahead of it would (#723).
describe('isReadAsSent (#723)', () => {
  const text: JSONSchema = { type: 'string' }
  const open: JSONSchema = { type: 'object', properties: { a: text } }
  const definitions = { Open: open, Text: text }

  it.concurrent.each<[string, JSONSchema | readonly JSONSchema[], boolean]>([
    ['scalars', [text, { type: 'integer' }], true],
    ['an object that refuses undeclared keys', { ...open, additionalProperties: false }, true],
    ['an object that keeps them', { ...open, additionalProperties: true }, true],
    ['an object that leaves them out', open, false],
    ['properties with no type', { properties: { a: text } }, false],
    ['a list of types with an object', { type: ['object', 'null'] }, false],
    ['an object in an array', { type: 'array', items: open }, false],
    ['a definition of an object', { $ref: '#/$defs/Open' }, false],
    ['a definition of a string', { $ref: '#/$defs/Text' }, true],
    ['a 64-bit integer', [text, { type: 'integer', format: 'int64' }], false],
    ['a default', { type: 'array', items: { type: 'string', default: 'a' } }, false],
    ['a property named default', { type: 'array', items: { enum: ['default'] } }, true],
  ])('%s', (_, schema, expected) => {
    expect(isReadAsSent(schema, definitions)).toBe(expected)
  })
})

describe('hasNotBesideCombinator (#723)', () => {
  const union: JSONSchema = { anyOf: [{ type: 'string' }], not: { const: 'a' } }

  it.concurrent.each<[string, JSONSchema, boolean]>([
    ['beside an anyOf', union, true],
    ['in a property', { type: 'object', properties: { a: union } }, true],
    ['in a definition', { type: 'array', items: { $ref: '#/$defs/Union' } }, true],
    ['beside a type', { type: 'string', not: { const: 'a' } }, false],
    ['in a member', { anyOf: [{ type: 'string', not: { const: 'a' } }] }, false],
    ['a definition that refers to itself', { $ref: '#/$defs/Node' }, false],
  ])('%s', (_, schema, expected) => {
    const node: JSONSchema = { anyOf: [{ $ref: '#/$defs/Node' }, { type: 'null' }] }
    expect(hasNotBesideCombinator(schema, { Union: union, Node: node })).toBe(expected)
  })
})
