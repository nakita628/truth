import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'v.object({})'],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'v.object({foo:v.string()})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'v.object({foo:v.string(),bar:v.optional(v.number())})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' } },
      },
      'v.partial(v.object({foo:v.string()}))',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: false,
      },
      'v.strictObject({test:v.string()})',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: true,
      },
      'v.looseObject({test:v.string()})',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
      'v.record(v.string(),v.string())',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits v.pipe with v.check for minProperties', () => {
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length>=2)(raw as Record<string,unknown>)),v.looseObject({a:v.string()}))',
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length>=1)(raw as Record<string,unknown>),"too few"),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length<=3)(raw as Record<string,unknown>),"too many"),v.looseObject({a:v.string()}))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length===0)(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length>=1)(raw as Record<string,unknown>)),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
    ])(
      'checks the keys of an object with no properties or additionalProperties schema (#88): %o → %s',
      (input, expected) => {
        expect(object(input, 'Schema', false)).toBe(expected)
      },
    )

    it('emits pattern-based check', () => {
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^[a-z]+$")))(raw as Record<string,unknown>)),v.looseObject({a:v.string()}))',
      )
    })

    it('emits enum-based check', () => {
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).every((key)=>["a","b","c"].includes(key)))(raw as Record<string,unknown>)),v.looseObject({a:v.string()}))',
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>((re)=>Object.keys(input).every((key)=>re.test(key)))(new RegExp("^[a-z]+$")))(raw as Record<string,unknown>),"lowercase only"),v.looseObject({a:v.string()}))',
      )
    })
  })

  describe('patternProperties', () => {
    it('emits per-pattern v.check', () => {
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.entries(input).every(([key,value])=>!new RegExp("^x-").test(key)||v.safeParse(v.string(),value).success))(raw as Record<string,unknown>)),v.looseObject({a:v.string()}))',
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
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.entries(input).every(([key,value])=>!new RegExp("^id_").test(key)||v.safeParse(v.number(),value).success))(raw as Record<string,unknown>)),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.entries(input).every(([key,value])=>new RegExp("^id_").test(key)||v.safeParse(v.string(),value).success))(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits v.check per key', () => {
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
        'v.pipe(v.looseObject({card:v.string(),billing:v.optional(v.string())}),v.check((input)=>!Object.hasOwn(input,"card")||(Object.hasOwn(input,"billing"))))',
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
        'v.pipe(v.partial(v.looseObject({a:v.string(),b:v.string(),c:v.string()})),v.check((input)=>!Object.hasOwn(input,"a")||(Object.hasOwn(input,"b")&&Object.hasOwn(input,"c")),"a needs b and c"))',
      )
    })
  })

  describe('x-properties-message', () => {
    it('wraps object with rawCheck that rewrites property-level messages', () => {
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
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.object({a:v.string()}),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:"bad props",path:issue.path})}else{addIssue({message:issue.message})}}}}),v.object({a:v.string()}))',
      )
    })

    it('accepts arrow expression message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': '(issue) => `bad ${issue.path[0].key}`',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.object({a:v.string()}),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:((issue) => `bad ${issue.path[0].key}`)(issue),path:issue.path})}else{addIssue({message:issue.message})}}}}),v.object({a:v.string()}))',
      )
    })
  })

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', patternProperties: {}, additionalProperties: false },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.keys(input).length===0)(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'v.pipe(v.unknown(),v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>Object.values(input).every((value)=>v.safeParse(v.string(),value).success))(raw as Record<string,unknown>)),v.partial(v.looseObject({})))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })
})

describe('own-key checks on names v.looseObject drops (#94, #130)', () => {
  it('keeps the in test for constructor, so a value that sends it is not refused', () => {
    const out = object(
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['constructor'],
        dependentRequired: { a: ['constructor'] },
      },
      'Schema',
      false,
    )
    expect(out).toContain('("constructor" in input)')
    expect(out).not.toContain('Object.hasOwn(input,"constructor")')
  })
})
