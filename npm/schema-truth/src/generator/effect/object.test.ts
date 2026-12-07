import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'Schema.Struct({})'],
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).length>=2))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).length>=1,{message:"too few"}),Schema.makeFilter((input)=>Object.keys(input).length<=3,{message:"too many"}))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).length===0))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a"))))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a"))))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).length>=1),Schema.makeFilter((input)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a"))))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^[a-z]+$"))))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).every((key)=>["a","b","c"].includes(key))))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^[a-z]+$")),{message:"lowercase only"}))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:RegExp|undefined)=>Object.entries(input).every(([key,value])=>!($re0??=new RegExp("^x-")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)))',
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
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:RegExp|undefined)=>Object.entries(input).every(([key,value])=>!($re0??=new RegExp("^id_")).test(key)||Schema.is(Schema.toEncoded(Schema.Number))(value)))(undefined)),Schema.makeFilter((input)=>(($re0:RegExp|undefined)=>Object.entries(input).every(([key,value])=>($re0??=new RegExp("^id_")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)))',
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
        'Schema.StructWithRest(Schema.Struct({card:Schema.String,billing:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!Object.hasOwn(input,"card")||(Object.hasOwn(input,"billing"))))',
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
        'Schema.StructWithRest(Schema.Struct({a:Schema.optionalKey(Schema.String),b:Schema.optionalKey(Schema.String),c:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!Object.hasOwn(input,"a")||(Object.hasOwn(input,"b")&&Object.hasOwn(input,"c")),{message:"a needs b and c"}))',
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
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.keys(input).length===0))',
      )
    })

    it('tests only the patterns when no property is named', () => {
      expect(
        object(
          { type: 'object', patternProperties: { '^x-': {} }, additionalProperties: false },
          'Schema',
          false,
        ),
      ).toContain(
        '(($re0:RegExp|undefined)=>Object.keys(input).every((key)=>($re0??=new RegExp("^x-")).test(key)))(undefined)',
      )
    })
  })

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Object.values(input).every((value)=>Schema.is(Schema.toEncoded(Schema.String))(value))))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })
})

describe('an optional property with a default inside it (#262)', () => {
  it('stays optional when only a oneOf member carries a default', () => {
    const out = object(
      {
        type: 'object',
        properties: {
          p: {
            oneOf: [
              { type: 'object', properties: { x: { type: 'string', default: 'd' } } },
              { type: 'string' },
            ],
          },
        },
      },
      'Schema',
      false,
    )
    expect(out).toContain('p:Schema.optionalKey(Schema.Union([')
  })

  it('stays optional when the allOf default beside it is not kept', () => {
    const out = object(
      {
        type: 'object',
        properties: {
          p: {
            properties: { x: { type: 'string', default: 'a' } },
            allOf: [{ type: 'object' }, { default: 5 }],
          },
        },
      },
      'Schema',
      false,
    )
    expect(out).toContain('p:Schema.optionalKey(')
  })

  it('leaves a property carrying its own default to its decoding default', () => {
    const out = object(
      { type: 'object', properties: { p: { type: 'string', default: 'd' } } },
      'Schema',
      false,
    )
    expect(out).toContain('p:Schema.String.pipe(Schema.withDecodingDefault(')
    expect(out).not.toContain('optionalKey')
  })
})
