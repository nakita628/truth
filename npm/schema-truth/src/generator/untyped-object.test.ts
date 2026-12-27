import { describe, expect, it } from 'vite-plus/test'

import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

// Keywords that read an object's keys, with no `type`, hold only when the value is an
// object; they compiled to "any value" before (#170).
describe('an untyped node of object keywords is an object check (#170)', () => {
  it.each([
    [
      'zod',
      zod,
      'z.any().check((ctx)=>{const val=ctx.value;if(typeof val!==\'object\'||val===null||globalThis.Array.isArray(val))return;const result=z.looseObject({}).refine((val)=>["b"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.any(),v.check((input)=>typeof input!==\'object\'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>["b"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success))',
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input)=>typeof input!==\'object\'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>["b"].every((key)=>globalThis.Object.hasOwn(input,key)))))(input)))',
    ],
    [
      'arktype',
      arktype,
      'type("unknown").narrow((data) => typeof data !== \'object\' || data === null || globalThis.Array.isArray(data) || type({b:"unknown"}).allows(data))',
    ],
    [
      'typebox',
      typebox,
      'Type.Unsafe<any>(Type.Union([Type.Object({b:Type.Any()}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())]))',
    ],
  ] as const)('%s', (_, generate, whole) => {
    expect(generate({ required: ['b'] })).toBe(whole)
  })

  it('typebox: an open object with no properties keeps its key keywords', () => {
    expect(typebox({ type: 'object', additionalProperties: true, minProperties: 2 })).toBe(
      'Type.Object({},{minProperties:2})',
    )
  })

  it('typebox: keeps the meta of the node and a $ref under it, typed any', () => {
    const code = typebox(
      { description: 'd', minProperties: 1, dependentSchemas: { a: { $ref: '#/$defs/X' } } },
      'Schema',
    )
    expect(code.startsWith('Type.Unsafe<any>(Type.Union([')).toBe(true)
    expect(code).toBe(
      'Type.Unsafe<any>(Type.Union([Type.Object({},{minProperties:1,dependentSchemas:{"a":XSchema}}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())],{description:"d"}))',
    )
  })

  it.each([
    ['zod', zod, '.success,{error:"boom"})'],
    ['valibot', valibot, '.success,"boom"))'],
    ['effect', effect, '(input),{message:"boom"}))'],
    ['arktype', arktype, '|| ctx.mustBe("boom"))'],
  ] as const)('%s: reports the node message on the object check', (_, generate, expected) => {
    expect(generate({ required: ['b'], 'x-error-message': 'boom' }).endsWith(expected)).toBe(true)
  })

  it.each([
    ['zod', zod, 'z.any()'],
    ['valibot', valibot, 'v.any()'],
    ['effect', effect, 'Schema.Unknown'],
    ['arktype', arktype, '"unknown"'],
  ] as const)(
    '%s: leaves a bare additionalProperties: false member as it was',
    (_, generate, expected) => {
      expect(generate({ additionalProperties: false })).toBe(expected)
    },
  )
})

describe('Effect: an allOf with an open object member (#170 review)', () => {
  it('merges the fields and keeps the object open', () => {
    expect(
      effect({
        allOf: [
          { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
          {
            type: 'object',
            properties: { b: { type: 'string' } },
            required: ['b'],
            additionalProperties: true,
          },
        ],
      }),
    ).toBe(
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])',
    )
  })
})

describe('the untyped object check, second review of #170', () => {
  it('zod: keeps the node wrappers out of the inner object', () => {
    const code = zod({ required: ['b'], 'x-catch': {} })
    expect(code.split('.catch(')).toStrictEqual([
      'z.any().check((ctx)=>{const val=ctx.value;if(typeof val!==\'object\'||val===null||globalThis.Array.isArray(val))return;const result=z.looseObject({}).refine((val)=>["b"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})',
      '{})',
    ])
  })

  it.each([
    [
      'zod',
      zod,
      'z.any().check((ctx)=>{const val=ctx.value;if(typeof val!==\'object\'||val===null||globalThis.Array.isArray(val))return;const result=z.looseObject({}).refine((val)=>["x"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.any(),v.check((input)=>typeof input!==\'object\'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>["x"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success))',
    ],
    [
      'arktype',
      arktype,
      'type("unknown").narrow((data) => typeof data !== \'object\' || data === null || globalThis.Array.isArray(data) || type({x:"unknown"}).allows(data))',
    ],
  ] as const)(
    '%s: leaves additionalProperties out of the object a key keyword checks',
    (_, generate, expected) => {
      expect(generate({ required: ['x'], additionalProperties: false })).toBe(expected)
    },
  )

  it('typebox: reports the node message on the union', () => {
    expect(typebox({ required: ['b'], 'x-error-message': 'boom' })).toBe(
      'Type.Unsafe<any>(Type.Union([Type.Object({b:Type.Any()}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())],{errorMessage:"boom"}))',
    )
  })

  it('effect: merges an open member that carries an annotation', () => {
    const code = effect({
      allOf: [
        { type: 'object', properties: { a: { type: 'string' } } },
        {
          type: 'object',
          description: 'x',
          properties: { b: { type: 'string' } },
          additionalProperties: true,
        },
      ],
    })
    expect(code.startsWith('Schema.StructWithRest(Schema.Struct({...')).toBe(true)
  })
})
