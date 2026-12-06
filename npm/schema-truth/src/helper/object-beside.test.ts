import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { objectBesideCombinator } from './additional-beside.js'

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
    expect(JSON.stringify(split?.allOf?.[0])).toContain('{"type":"string"}')
  })
})
