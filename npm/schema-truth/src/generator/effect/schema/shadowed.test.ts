import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../../parser/index.js'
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

  it.each<[string, JSONSchema, string]>([
    [
      'a member whose shared key holds nothing',
      {
        allOf: [
          { type: 'object', properties: { b: {} } },
          { type: 'object', properties: { b: { type: 'string' } } },
        ],
      },
      'Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields})',
    ],
    [
      'members with no shared key',
      {
        allOf: [
          { type: 'object', properties: { a: { type: 'string' } } },
          { type: 'object', properties: { b: { type: 'string' } } },
        ],
      },
      'Schema.Struct({...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields})',
    ],
  ])('adds no check for %s', (_, schema, expected) => {
    expect(effect(schema)).toBe(expected)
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
    ).toBe(
      'Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))}).fields})',
    )
  })

  const int64 =
    'Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n})'

  it.each<[string, JSONSchema, string]>([
    [
      'a later member that transforms the key',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'integer', minimum: 0 } } },
          { type: 'object', properties: { b: { type: 'integer', format: 'int64' } } },
        ],
      },
      `,...Schema.Struct({b:Schema.optionalKey(${int64},Schema.isGreaterThanOrEqualToBigInt(0n)))}).fields})`,
    ],
    [
      'a member that transforms the key',
      {
        allOf: [
          { type: 'object', properties: { b: { type: 'integer', format: 'int64' } } },
          { type: 'object', properties: { b: {} }, required: ['b'] },
        ],
      },
      `,...Schema.Struct({b:${int64})}).fields})`,
    ],
  ])('holds every declaration in one field for %s (#385)', (_, schema, expected) => {
    expect(effect(schema).endsWith(expected)).toBe(true)
  })

  it('holds every declaration of a shared key on the wire too (#395)', () => {
    const integer =
      'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()'
    expect(
      effect(
        {
          allOf: [
            { type: 'object', properties: { b: { type: 'integer', minimum: 0 } } },
            { type: 'object', properties: { b: { type: 'integer' } } },
          ],
        },
        'Schema',
        false,
        { paramIn: 'query' },
      ).endsWith(
        `,...Schema.Struct({b:Schema.optionalKey(${integer},Schema.isGreaterThanOrEqualTo(0)).check(Schema.makeFilter((input)=>Schema.is(${integer}))(input))))}).fields})`,
      ),
    ).toBe(true)
  })
})

// A merge spreads the members' fields alone, so the checks beside a member's struct are
// carried onto the merged value.
describe("effect: an allOf struct merge keeps the members' checks", () => {
  it.each<[string, JSONSchema, string]>([
    [
      "a member's object-level check, under its message (#384)",
      {
        allOf: [
          {
            type: 'object',
            properties: { b: { type: 'string' } },
            minProperties: 2,
            'x-minProperties-message': 'two',
          },
          { type: 'object', properties: { c: {} } },
        ],
      },
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({c:Schema.optionalKey(Schema.Unknown)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=2,{message:"two"}))',
    ],
    [
      'a required key no property declares (#395)',
      {
        allOf: [
          { type: 'object', properties: { a: {} }, required: ['z'] },
          { type: 'object', properties: { c: {} } },
        ],
      },
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({a:Schema.optionalKey(Schema.Unknown)}).fields,...Schema.Struct({c:Schema.optionalKey(Schema.Unknown)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>["z"].every((key)=>globalThis.Object.hasOwn(input,key))))',
    ],
    [
      "a member's additionalProperties schema (#395)",
      {
        allOf: [
          { type: 'object', properties: { b: {} }, additionalProperties: { type: 'string' } },
          { type: 'object', properties: { c: {} } },
        ],
      },
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields,...Schema.Struct({c:Schema.optionalKey(Schema.Unknown)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.entries(input).every(([key,value])=>["b"].includes(key)||Schema.is(Schema.toEncoded(Schema.String))(value))))',
    ],
    [
      'the shadow check of a merge that is itself a member (#385)',
      {
        allOf: [
          {
            allOf: [
              { type: 'object', properties: { b: { type: 'string' } } },
              { type: 'object', properties: { b: {} } },
            ],
          },
          { type: 'object', properties: { c: { type: 'string' } } },
        ],
      },
      'Schema.Struct({...Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.Unknown)}).fields}).fields,...Schema.Struct({c:Schema.optionalKey(Schema.String)}).fields}).check(Schema.makeFilter((input)=>Schema.is(Schema.StructWithRest(Schema.Struct({b:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]))(input)))',
    ],
  ])('carries %s', (_, schema, expected) => {
    expect(effect(schema)).toBe(expected)
  })
})
