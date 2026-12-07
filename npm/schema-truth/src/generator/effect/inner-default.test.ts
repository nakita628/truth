import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { effect } from './effect.js'

const object = (p: JSONSchema): JSONSchema => ({ type: 'object', properties: { p } })

// Only a property's own default makes its key optional with a default; one an inner field
// carries leaves the property optional (#391).
describe('effect: a property default (#391)', () => {
  it('keeps an allOf property with an inner default optional', () => {
    expect(
      effect(
        object({
          allOf: [
            { type: 'object', properties: { b: { type: 'string' } } },
            { type: 'object', properties: { c: { type: 'string', default: 'd' } } },
          ],
        }),
      ).startsWith('Schema.Struct({p:Schema.optionalKey('),
    ).toBe(true)
  })

  it.each<[string, JSONSchema]>([
    ['beside the type', { type: 'string', default: 'a' }],
    ['followed by an annotation', { type: 'string', default: 'a', description: 'd' }],
    ['followed by a not check', { type: 'string', default: 'a', not: { enum: ['b'] } }],
    [
      'with the default text in a description',
      { type: 'string', default: 'a', description: 'use .pipe(Schema.withDecodingDefault(x))' },
    ],
    ['in a default-only allOf member', { allOf: [{ type: 'string' }, { default: 'a' }] }],
    ['on a typed allOf member', { allOf: [{ type: 'string', default: 'a' }] }],
    ['in a nested allOf', { allOf: [{ allOf: [{ type: 'string', default: 'a' }] }] }],
  ])('leaves its own default %s unwrapped', (_, p) => {
    expect(effect(object(p))).not.toContain('Schema.optionalKey(')
  })

  it('leaves a serialized parameter with its own default unwrapped', () => {
    expect(
      effect(object({ type: 'string', default: 'a', 'x-allowEmptyValue': true }), 'Schema', false, {
        paramIn: 'query',
      }),
    ).not.toContain('Schema.optionalKey(')
  })

  it('keeps the property optional when its own default is dropped', () => {
    expect(
      effect(
        object({
          type: 'object',
          default: null,
          properties: { c: { type: 'string', default: 'd' } },
        }),
      ).startsWith('Schema.Struct({p:Schema.optionalKey('),
    ).toBe(true)
  })
})
