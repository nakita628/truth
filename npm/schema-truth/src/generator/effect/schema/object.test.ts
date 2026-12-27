import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../../parser/index.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'Schema.Record(Schema.String,Schema.Unknown)'],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'Schema.Struct({foo:Schema.String})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'Schema.Struct({foo:Schema.String,bar:Schema.optionalKey(Schema.Number)})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' } },
      },
      'Schema.Struct({foo:Schema.optionalKey(Schema.String)})',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
      'Schema.Record(Schema.String,Schema.String)',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits .pipe with Schema.filter for minProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 2,
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=2))',
      )
    })

    it('emits both with x-minimum-message / x-maximum-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            maxProperties: 3,
            'x-minProperties-message': 'too few',
            'x-maxProperties-message': 'too many',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=1,{message:"too few"}),Schema.makeFilter((input)=>globalThis.Object.keys(input).length<=3,{message:"too many"}))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length===0))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=1),Schema.makeFilter((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
    ])(
      'checks the keys of an object with no properties or additionalProperties schema (#88): %o → %s',
      (input, expected) => {
        expect(object(input, 'Schema', false)).toBe(expected)
      },
    )

    it('emits pattern-based filter', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$"))))',
      )
    })

    it('emits enum-based filter', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { enum: ['a', 'b', 'c'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).every((key)=>["a","b","c"].includes(key))))',
      )
    })

    it('uses x-propertyNames-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
            'x-propertyNames-message': 'lowercase only',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$")),{message:"lowercase only"}))',
      )
    })
  })

  describe('patternProperties', () => {
    it('emits per-pattern Schema.filter', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            patternProperties: { '^x-': { type: 'string' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)))',
      )
    })

    it('combines with record (additionalProperties: schema)', () => {
      expect(
        object(
          {
            type: 'object',
            additionalProperties: { type: 'string' },
            patternProperties: { '^id_': { type: 'number' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^id_")).test(key)||Schema.is(Schema.toEncoded(Schema.Number))(value)))(undefined)),Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>($re0??=new globalThis.RegExp("^id_")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)))',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits Schema.filter per key', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              card: { type: 'string' },
              billing: { type: 'string' },
            },
            required: ['card'],
            dependentRequired: { card: ['billing'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({card:Schema.String,billing:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!globalThis.Object.hasOwn(input,"card")||(globalThis.Object.hasOwn(input,"billing"))))',
      )
    })

    it('combines multiple dependent keys with x-dependentRequired-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'string' },
              c: { type: 'string' },
            },
            dependentRequired: { a: ['b', 'c'] },
            'x-dependentRequired-message': 'a needs b and c',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.optionalKey(Schema.String),b:Schema.optionalKey(Schema.String),c:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!globalThis.Object.hasOwn(input,"a")||(globalThis.Object.hasOwn(input,"b")&&globalThis.Object.hasOwn(input,"c")),{message:"a needs b and c"}))',
      )
    })
  })

  describe('x-properties-message', () => {
    it('wraps struct with transformOrFail that rewrites property-level messages', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': 'bad props',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(Schema.Struct({a:Schema.String}))(input),{message:"bad props"})).pipe(Schema.decodeTo(Schema.Struct({a:Schema.String})))',
      )
    })
  })

  describe('closed object with no properties (#60)', () => {
    it('checks there are no keys, as `[].includes(key)` does not type-check', () => {
      expect(
        object({ type: 'object', properties: {}, additionalProperties: false }, 'Schema', false),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length===0))',
      )
    })

    it('tests only the patterns when no property is named', () => {
      expect(
        object(
          { type: 'object', patternProperties: { '^x-': {} }, additionalProperties: false },
          'Schema',
          false,
        ),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||Schema.is(Schema.toEncoded(Schema.Unknown))(value)))(undefined)),Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(input).every((key)=>($re0??=new globalThis.RegExp("^x-")).test(key)))(undefined)))',
      )
    })
  })

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.values(input).every((value)=>Schema.is(Schema.toEncoded(Schema.String))(value))))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })

  // A struct reports a missing key with the `messageMissingKey` of the key's annotations, never
  // with a message of the key's schema (#637).
  describe('x-required-message of a missing key', () => {
    const definitions = {
      Title: { type: 'string', 'x-required-message': 'Enter a title' },
    } as const
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          type: 'object',
          properties: { body: { type: 'string', 'x-required-message': 'Enter a body' } },
          required: ['body'],
        },
        'Schema.Struct({body:Schema.String.annotate({message:"Enter a body"}).annotateKey({messageMissingKey:"Enter a body"})})',
      ],
      [
        { type: 'object', properties: { title: { $ref: '#/$defs/Title' } }, required: ['title'] },
        'Schema.Struct({title:TitleSchema.annotateKey({messageMissingKey:"Enter a title"})})',
      ],
      [
        {
          type: 'object',
          properties: { title: { allOf: [{ $ref: '#/$defs/Title' }], description: 'D' } },
          required: ['title'],
        },
        'Schema.Struct({title:TitleSchema.annotate({description:"D"}).annotateKey({messageMissingKey:"Enter a title"})})',
      ],
      [
        {
          type: 'object',
          properties: {
            inner: {
              type: 'object',
              properties: { a: { type: 'string', 'x-required-message': 'Enter a' } },
              required: ['a'],
            },
          },
          required: ['inner'],
        },
        'Schema.Struct({inner:Schema.Struct({a:Schema.String.annotate({message:"Enter a"}).annotateKey({messageMissingKey:"Enter a"})})})',
      ],
      // An optional key, a key with a decoding default and an empty message take none.
      [
        {
          type: 'object',
          properties: { body: { type: 'string', 'x-required-message': 'Enter a body' } },
        },
        'Schema.Struct({body:Schema.optionalKey(Schema.String.annotate({message:"Enter a body"}))})',
      ],
      [
        {
          type: 'object',
          properties: {
            body: { type: 'string', default: 'x', 'x-required-message': 'Enter a body' },
          },
          required: ['body'],
        },
        'Schema.Struct({body:Schema.String.annotate({message:"Enter a body"}).pipe(Schema.withDecodingDefault(Effect.succeed("x")))})',
      ],
      [
        {
          type: 'object',
          properties: { body: { type: 'string', 'x-required-message': '' } },
          required: ['body'],
        },
        'Schema.Struct({body:Schema.String})',
      ],
    ])('object(%o) → %s', (input, expected) => {
      expect(object(input, 'Schema', false, { definitions })).toBe(expected)
    })
  })
})
