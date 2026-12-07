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
      'Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields}).check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({b:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]))(input)))',
    )
  })

  it.each<[string, JSONSchema, string]>([
    [
      'only the shared key, beside a field that transforms',
      {
        allOf: [
          {
            type: 'object',
            properties: { a: { type: 'integer', format: 'int64' }, b: { type: 'string' } },
          },
          { type: 'object', properties: { b: {} } },
        ],
      },
      '.check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({b:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]))(input)))',
    ],
    [
      'a key the member requires',
      {
        allOf: [
          { type: 'object', properties: { b: {} }, required: ['b'] },
          { type: 'object', properties: { b: { type: 'string' } } },
        ],
      },
      '.check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({b:Schema.Unknown}),[Schema.Record(Schema.String,Schema.Unknown)]))(input)))',
    ],
    [
      'a constraint the member declares in its own allOf',
      {
        allOf: [
          {
            type: 'object',
            properties: { b: {} },
            allOf: [{ type: 'object', properties: { b: { type: 'string' } } }],
          },
          { type: 'object', properties: { b: {} } },
        ],
      },
      '.check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({b:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]))(input)))',
    ],
  ])('checks %s', (_, schema, expected) => {
    expect(effect(schema).endsWith(expected)).toBe(true)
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
      'a later member that transforms the key',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'integer', minimum: 0 } } },
          { type: 'object', properties: { b: { type: 'integer', format: 'int64' } } },
        ],
      },
    ],
    [
      'a member that transforms the key',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'integer', format: 'int64' } } },
          { type: 'object', properties: { b: {} } },
        ],
      },
    ],
  ])('adds no check for %s', (_, schema) => {
    expect(effect(schema)).not.toContain(
      'Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(',
    )
  })
  it('adds no check on the wire, where the merged field is the later member text', () => {
    expect(
      effect(
        {
          allOf: [
            { type: 'object', properties: { b: { type: 'integer' } } },
            { type: 'object', properties: { b: {} } },
          ],
        },
        'Schema',
        false,
        { paramIn: 'query' },
      ),
    ).not.toContain('Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(')
  })
})
