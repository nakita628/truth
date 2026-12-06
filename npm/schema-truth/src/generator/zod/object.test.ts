import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'z.object({})'],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'z.object({foo:z.string()})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'z.object({foo:z.string(),bar:z.number().exactOptional()})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' } },
      },
      'z.object({foo:z.string().exactOptional()})',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: false,
      },
      'z.strictObject({test:z.string()})',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: true,
      },
      'z.looseObject({test:z.string()})',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
      'z.record(z.string(),z.string())',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits .refine for minProperties', () => {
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length>=2)(raw as Record<string,unknown>)).pipe(z.looseObject({a:z.string()}))',
      )
    })

    it('emits .refine for maxProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            maxProperties: 5,
          },
          'Schema',
          false,
        ),
      ).toBe(
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length<=5)(raw as Record<string,unknown>)).pipe(z.looseObject({a:z.string()}))',
      )
    })

    it('emits both with x-minProperties-message / x-maxProperties-message', () => {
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length>=1)(raw as Record<string,unknown>),{error:"too few"}).refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length<=3)(raw as Record<string,unknown>),{error:"too many"}).pipe(z.looseObject({a:z.string()}))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length===0)(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>((re)=>Object.keys(val).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>((re)=>Object.keys(val).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length>=1)(raw as Record<string,unknown>)).refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>((re)=>Object.keys(val).every((key)=>re.test(key)))(new RegExp("^a")))(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
    ])(
      'checks the keys of an object with no properties or additionalProperties schema (#88): %o → %s',
      (input, expected) => {
        expect(object(input, 'Schema', false)).toBe(expected)
      },
    )

    it('emits pattern-based refine', () => {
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>((re)=>Object.keys(val).every((key)=>re.test(key)))(new RegExp("^[a-z]+$")))(raw as Record<string,unknown>)).pipe(z.looseObject({a:z.string()}))',
      )
    })

    it('emits enum-based refine', () => {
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).every((key)=>["a","b","c"].includes(key)))(raw as Record<string,unknown>)).pipe(z.looseObject({a:z.string()}))',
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>((re)=>Object.keys(val).every((key)=>re.test(key)))(new RegExp("^[a-z]+$")))(raw as Record<string,unknown>),{error:"lowercase only"}).pipe(z.looseObject({a:z.string()}))',
      )
    })
  })

  describe('patternProperties', () => {
    it('emits per-pattern refine', () => {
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.entries(val).every(([key,value])=>!new RegExp("^x-").test(key)||z.string().safeParse(value).success))(raw as Record<string,unknown>)).pipe(z.looseObject({a:z.string()}))',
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
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.entries(val).every(([key,value])=>!new RegExp("^id_").test(key)||z.number().safeParse(value).success))(raw as Record<string,unknown>)).refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.entries(val).every(([key,value])=>new RegExp("^id_").test(key)||z.string().safeParse(value).success))(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits .refine per key', () => {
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
        'z.looseObject({card:z.string(),billing:z.string().exactOptional()}).refine((val)=>!Object.hasOwn(val,"card")||(Object.hasOwn(val,"billing")))',
      )
    })

    it('combines multiple dependent keys', () => {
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
        'z.looseObject({a:z.string().exactOptional(),b:z.string().exactOptional(),c:z.string().exactOptional()}).refine((val)=>!Object.hasOwn(val,"a")||(Object.hasOwn(val,"b")&&Object.hasOwn(val,"c")),{error:"a needs b and c"})',
      )
    })
  })

  describe('x-properties-message', () => {
    it('wraps object with a check that rewrites property-level messages', () => {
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
        '(()=>{const Schema=z.object({a:z.string()});return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){if(issue.code===\'invalid_type\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'too_big\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'too_small\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_format\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'not_multiple_of\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'unrecognized_keys\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_union\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_key\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_element\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_value\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'custom\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}}}}).pipe(Schema)})()',
      )
    })

    it('accepts arrow expression message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': '(issue) => `bad ${issue.path[0]}`',
          },
          'Schema',
          false,
        ),
      ).toBe(
        "(()=>{const Schema=z.object({a:z.string()});return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){if(issue.code==='invalid_type'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='too_big'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='too_small'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='invalid_format'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='not_multiple_of'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='unrecognized_keys'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='invalid_union'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='invalid_key'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='invalid_element'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='invalid_value'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}else if(issue.code==='custom'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?((issue) => `bad ${issue.path[0]}`)(issue):issue.message})}}}}).pipe(Schema)})()",
      )
    })

    it('composes with refines for minProperties / maxProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            'x-properties-message': 'bad props',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length>=1)(raw as Record<string,unknown>)).pipe((()=>{const Schema=z.looseObject({a:z.string()});return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){if(issue.code===\'invalid_type\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'too_big\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'too_small\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_format\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'not_multiple_of\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'unrecognized_keys\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_union\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_key\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_element\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'invalid_value\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}else if(issue.code===\'custom\'){ctx.issues.push({...issue,input:issue.input,message:issue.path.length>0?"bad props":issue.message})}}}}).pipe(Schema)})())',
      )
    })
  })

  // Note: `.readonly()` is appended by the dispatcher (`zod.ts:readonly`),
  // not by `object()`. End-to-end readonly behavior is covered by zod.test.ts /
  // index.test.ts.

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', patternProperties: {}, additionalProperties: false },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.keys(val).length===0)(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'z.unknown().refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>Object.values(val).every((value)=>z.string().safeParse(value).success))(raw as Record<string,unknown>)).pipe(z.looseObject({}))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })
})

describe('dependentRequired with an empty list (#94)', () => {
  it('adds no check, since an empty list always holds', () => {
    expect(
      object(
        { type: 'object', properties: { a: { type: 'string' } }, dependentRequired: { a: [] } },
        'Schema',
        false,
      ),
    ).not.toContain('||()')
  })
})
