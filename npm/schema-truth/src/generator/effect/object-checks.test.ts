import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { effect } from './effect.js'

// A struct merge spreads each member's fields, so the checks a member carries beside them
// are checked on the merged value (#384).
describe('effect: an allOf member checks beside its fields (#384)', () => {
  it('keeps minProperties on the merged struct', () => {
    expect(
      effect({
        allOf: [
          { type: 'object', properties: { b: { type: 'string' } }, minProperties: 2 },
          { type: 'object', properties: { c: {} } },
        ],
      }),
    ).toBe(
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({c:Schema.optionalKey(Schema.Unknown)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=2)))(input)))',
    )
  })

  it('carries the message the check reports', () => {
    expect(
      effect({
        allOf: [
          {
            type: 'object',
            properties: { b: { type: 'string' } },
            minProperties: 2,
            'x-minProperties-message': 'two keys',
          },
          { type: 'object', properties: { c: {} } },
        ],
      }),
    ).toContain('"two keys"')
  })

  it.each<[string, JSONSchema]>([
    [
      'members with fields only',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'string' } } },
          { type: 'object', properties: { c: {} } },
        ],
      },
    ],
  ])('adds no check for %s', (_, schema) => {
    expect(effect(schema)).not.toContain('.check(')
  })
})
