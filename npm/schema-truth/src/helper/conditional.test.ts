import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { conditionalOutsideObject } from './conditional.js'

describe('conditionalOutsideObject', () => {
  it.concurrent.each<[JSONSchema]>([
    [{ type: 'string' }],
    [{ type: 'string', if: { maxLength: 1 } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'string', then: { pattern: '^x$' } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'object', if: { required: ['a'] }, then: { required: ['b'] } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: ['object', 'null'], if: { required: ['a'] }, then: { required: ['b'] } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ type: 'string', properties: {}, if: { maxLength: 1 }, then: { pattern: '^x$' } }],
  ])('conditionalOutsideObject(%o) -> undefined', (schema) => {
    expect(conditionalOutsideObject(schema)).toBeUndefined()
  })

  it('takes the conditional off the node and reads bare branches with its type', () => {
    expect(
      conditionalOutsideObject({
        type: 'string',
        minLength: 1,
        if: { maxLength: 1 },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { pattern: '^x$' },
        'x-if-message': 'short means x',
      }),
    ).toStrictEqual({
      rest: { type: 'string', minLength: 1 },
      condition: { type: 'string', maxLength: 1 },
      consequent: { type: 'string', pattern: '^x$' },
      alternative: undefined,
      thenMessage: 'short means x',
      elseMessage: 'short means x',
    })
  })

  it('leaves a branch as written when it names a type, a combinator or the node takes null', () => {
    expect(
      conditionalOutsideObject({
        type: 'integer',
        if: { type: 'number', minimum: 10 },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { not: { const: 13 } },
        else: { maximum: 3 },
        'x-else-message': 'at most 3',
      }),
    ).toStrictEqual({
      rest: { type: 'integer' },
      condition: { type: 'number', minimum: 10 },
      consequent: { not: { const: 13 } },
      alternative: { type: 'integer', maximum: 3 },
      thenMessage: undefined,
      elseMessage: 'at most 3',
    })
    expect(
      conditionalOutsideObject({
        type: 'string',
        nullable: true,
        if: { maxLength: 1 },
        else: { minLength: 3 },
      }),
    ).toStrictEqual({
      rest: { type: 'string', nullable: true },
      condition: { maxLength: 1 },
      consequent: undefined,
      alternative: { minLength: 3 },
      thenMessage: undefined,
      elseMessage: undefined,
    })
  })
})

// `if` / `then` / `else` hold for a value of any type (JSON Schema 2020-12 core §10.2.2), and a
// node with no `type` may hold one that is not an object (#723).
describe('conditionalOutsideObject on a node with no type (#723)', () => {
  const text: JSONSchema = { type: 'string' }
  const keys: JSONSchema = { properties: { a: text } }
  const definitions = { Keys: keys, Text: text }
  const notAnObject: JSONSchema = { not: { type: 'object' } }
  // The boolean schema, as the parser hands it over.
  const never = false as never

  // The check of an object reads these: they say nothing of a value that is not one, take the
  // keys a branch evaluates, or stand on a node the generators read as an object.
  it.concurrent.each<[string, JSONSchema]>([
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    ['branches on keys', { if: { required: ['a'] }, then: { required: ['b'] } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    ['a branch on keys, whatever the condition', { if: text, then: { required: ['b'] } }],
    ['an else no other value reaches', { if: { required: ['a'] }, else: never }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    ['a definition on keys', { if: { $ref: '#/$defs/Keys' }, then: { $ref: '#/$defs/Keys' } }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    ['properties beside it', { properties: {}, if: text, then: never }],
    [
      'unevaluatedProperties beside it',
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      { anyOf: [text], if: text, then: { maxLength: 1 }, unevaluatedProperties: false },
    ],
  ])('leaves %s to the check of an object', (_, schema) => {
    expect(conditionalOutsideObject(schema, { definitions })).toBeUndefined()
  })

  // The branches of a parameter read text, not the value the node read from it (#724).
  it('leaves it to the check of an object on the string wire', () => {
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    const schema: JSONSchema = { enum: ['a', 1], if: text, then: { maxLength: 0 } }
    expect(conditionalOutsideObject(schema, { paramIn: 'query' })).toBeUndefined()
  })

  it('takes it off the node, whose message stands in for its own', () => {
    expect(
      conditionalOutsideObject({
        anyOf: [text],
        if: { maxLength: 1 },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { pattern: '^x$' },
        else: never,
        'x-else-message': 'one letter',
        'x-error-message': 'no such value',
      }),
    ).toStrictEqual({
      rest: { anyOf: [text], 'x-error-message': 'no such value' },
      condition: { maxLength: 1 },
      consequent: { pattern: '^x$' },
      alternative: never,
      thenMessage: 'no such value',
      elseMessage: 'one letter',
    })
  })

  // The generators read `properties` as an object, and one type of a list that names `object` or
  // `array`, so a branch is spelled out for them.
  it.concurrent.each<[string, JSONSchema, JSONSchema]>([
    ['properties', keys, { anyOf: [{ ...keys, type: 'object' }, notAnObject] }],
    [
      'properties beside another keyword',
      { ...keys, maxLength: 2 },
      { allOf: [{ anyOf: [{ ...keys, type: 'object' }, notAnObject] }, { maxLength: 2 }] },
    ],
    [
      'properties in a combinator and a not',
      { allOf: [keys], oneOf: [keys, text], not: keys },
      {
        allOf: [{ anyOf: [{ ...keys, type: 'object' }, notAnObject] }],
        oneOf: [{ anyOf: [{ ...keys, type: 'object' }, notAnObject] }, text],
        not: { anyOf: [{ ...keys, type: 'object' }, notAnObject] },
      },
    ],
    [
      'a definition with properties',
      { $ref: '#/$defs/Keys' },
      { anyOf: [{ $ref: '#/$defs/Keys' }, notAnObject] },
    ],
    ['another definition', { $ref: '#/$defs/Text' }, { $ref: '#/$defs/Text' }],
    [
      'a list of types',
      { type: ['array', 'string'], minLength: 1 },
      {
        anyOf: [
          { type: 'array', minLength: 1 },
          { type: 'string', minLength: 1 },
        ],
      },
    ],
    ['a list of scalar types', { type: ['string', 'null'] }, { type: ['string', 'null'] }],
  ])('reads a branch with %s for a value of any type', (_, branch, expected) => {
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    const schema: JSONSchema = { enum: ['a'], if: branch, then: never }
    expect(conditionalOutsideObject(schema, { definitions })?.condition).toStrictEqual(expected)
  })

  it('writes an object, and what is none, as the target asks', () => {
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    const schema: JSONSchema = { enum: ['a'], if: { type: 'object' }, then: keys }
    const forms = {
      object: { type: 'object', additionalProperties: true },
      others: [text],
    } as const
    const read = conditionalOutsideObject(schema, undefined, forms)
    expect([read?.condition, read?.consequent]).toStrictEqual([
      { type: 'object', additionalProperties: true },
      { anyOf: [{ ...keys, type: 'object' }, text] },
    ])
  })
})
