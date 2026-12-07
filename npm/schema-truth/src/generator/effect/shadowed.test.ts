import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { effect } from './effect.js'

// A struct merge keeps one field per key, so the member a later one shadows is still checked
// on the merged value (#378).
describe('effect: an allOf member a later one shadows (#378)', () => {
  it('checks the shadowed member on the merged struct', () => {
    expect(
      effect({
        allOf: [
          { type: 'object', properties: { b: { type: 'string' } } },
          { type: 'object', properties: { b: {} } },
        ],
      }),
    ).toBe(
      'Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields}).check(Schema.makeFilter((input)=>Schema.is(Schema.Struct({b:Schema.optionalKey(Schema.String)}))(input)))',
    )
  })

  it.each<[string, JSONSchema]>([
    [
      'a member whose shared key holds nothing',
      {
        allOf: [
          { type: 'object', properties: { b: {} } },
          { type: 'object', properties: { b: { type: 'string' } } },
        ],
      },
    ],
    [
      'members with no shared key',
      {
        allOf: [
          { type: 'object', properties: { a: { type: 'string' } } },
          { type: 'object', properties: { b: { type: 'string' } } },
        ],
      },
    ],
    [
      'a member that transforms values',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'integer', format: 'int64' } } },
          { type: 'object', properties: { b: {} } },
        ],
      },
    ],
  ])('adds no check for %s', (_, schema) => {
    expect(effect(schema)).not.toContain('Schema.makeFilter((input)=>Schema.is(Schema.Struct(')
  })
})
