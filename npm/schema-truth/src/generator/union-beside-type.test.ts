import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

type Generate = (
  schema: JSONSchema,
  rootName?: string,
  isLib?: boolean,
  options?: { readonly paramIn?: 'query' },
) => string

// A type beside a `oneOf` or an `anyOf` applies with it: the union branches read their members
// only, so the array's own keywords were dropped and `[{}]` was taken (#622).
describe('a type beside a union (#622)', () => {
  const batch: JSONSchema = {
    type: 'array',
    minItems: 1,
    items: { type: 'object', required: ['sku'], properties: { sku: { type: 'string' } } },
    anyOf: [{ maxItems: 1 }, { minItems: 3 }],
  }

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      'z.intersection(z.array(z.object({sku:z.string()})).min(1),z.union([z.any().check((ctx)=>{const val=ctx.value;if(!globalThis.Array.isArray(val))return;const result=z.array(z.any()).max(1).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}}),z.any().check((ctx)=>{const val=ctx.value;if(!globalThis.Array.isArray(val))return;const result=z.array(z.any()).min(3).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})]) as z.ZodType<unknown>)',
    ],
    [
      'valibot',
      valibot,
      'v.intersect([v.pipe(v.array(v.object({sku:v.string()})),v.minLength(1)),v.union([v.pipe(v.any(),v.check((input)=>(!globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.array(v.any()),v.maxLength(1)),input).success))),v.pipe(v.any(),v.check((input)=>(!globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.array(v.any()),v.minLength(3)),input).success)))]) as v.GenericSchema<unknown>])',
    ],
    [
      'effect',
      effect,
      'Schema.Array(Schema.Struct({sku:Schema.String})).check(Schema.isMinLength(1)).check(Schema.makeFilter((input)=>Schema.is(Schema.Union([Schema.Unknown.check(Schema.makeFilter((input)=>(!globalThis.Array.isArray(input)||Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMaxLength(1)))(input)))),Schema.Unknown.check(Schema.makeFilter((input)=>(!globalThis.Array.isArray(input)||Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(3)))(input))))]))(input)))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.Array(Type.Object({sku:Type.String()}),{minItems:1}),Type.Unsafe<unknown>(Type.Union([Type.Unsafe<any>(Type.Union([Type.Array(Type.Any(),{maxItems:1}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})])),Type.Unsafe<any>(Type.Union([Type.Array(Type.Any(),{minItems:3}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})]))]))])',
    ],
    [
      'arktype',
      arktype,
      'type(type(type(type({sku:"string"})).array()).and(type("unknown[] >= 1"))).and(type(type("unknown").narrow((data) => (!globalThis.Array.isArray(data) || type("unknown[]").and(type("unknown[] <= 1")).allows(data)))).or(type("unknown").narrow((data) => (!globalThis.Array.isArray(data) || type("unknown[]").and(type("unknown[] >= 3")).allows(data)))))',
    ],
  ])('%s: reads the array and the union as the members of an allOf', (_, generate, expected) => {
    expect(generate(batch)).toBe(expected)
  })

  const code: JSONSchema = {
    type: 'string',
    oneOf: [{ maxLength: 1 }, { minLength: 3 }],
    'x-error-message': 'a code',
  }

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      'z.intersection(z.string({error:"a code"}),z.xor([z.any().check((ctx)=>{const val=ctx.value;if(typeof val!==\'string\')return;const result=z.string().max(1).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}}),z.any().check((ctx)=>{const val=ctx.value;if(typeof val!==\'string\')return;const result=z.string().min(3).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})],{error:"a code"}) as z.ZodType<unknown>)',
    ],
    [
      'valibot',
      valibot,
      'v.intersect([v.string("a code"),v.union([v.pipe(v.any(),v.check((input)=>(typeof input!==\'string\'||v.safeParse(v.pipe(v.string(),v.maxCodePoints(1)),input).success))),v.pipe(v.any(),v.check((input)=>(typeof input!==\'string\'||v.safeParse(v.pipe(v.string(),v.minCodePoints(3)),input).success)))],"a code") as v.GenericSchema<unknown>])',
    ],
    [
      'effect',
      effect,
      'Schema.String.annotate({message:"a code"}).check(Schema.makeFilter((input)=>Schema.is(Schema.Union([Schema.Unknown.check(Schema.makeFilter((input)=>(typeof input!==\'string\'||Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input)))),Schema.Unknown.check(Schema.makeFilter((input)=>(typeof input!==\'string\'||Schema.is(Schema.String.check(Schema.isMinCodePoints(3)))(input))))]).annotate({message:"a code"}))(input),{message:"a code"}))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.String({errorMessage:"a code"}),Type.Unsafe<unknown>(Type.Union([Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String({maxLength:1}),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})])),Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String({minLength:3}),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})]))],{errorMessage:"a code"}))])',
    ],
    [
      'arktype',
      arktype,
      'type(type("string").describe("a code")).and(type(type("unknown").narrow((data) => (typeof data!==\'string\' || type("string").narrow((data, ctx) => globalThis.Array.from(data).length <= 1 || ctx.reject({ code: "maxLength", rule: 1, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data)))).or(type("unknown").narrow((data) => (typeof data!==\'string\' || type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 3 || ctx.reject({ code: "minLength", rule: 3, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data)))).describe("a code"))',
    ],
  ])("%s: reports the node's x-error-message from both members", (_, generate, expected) => {
    expect(generate(code)).toBe(expected)
  })

  const label: JSONSchema = {
    type: 'string',
    oneOf: [{ type: 'string', enum: ['cover'] }, { type: 'boolean' }],
  }

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.intersection(z.xor([z.literal("cover"),z.boolean()]),z.string())'],
    ['valibot', valibot, 'v.intersect([v.union([v.literal("cover"),v.boolean()]),v.string()])'],
    [
      'effect',
      effect,
      'Schema.Union([Schema.Literal("cover"),Schema.Boolean]).check(Schema.makeFilter((input)=>Schema.is(Schema.String)(input)))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.Union([Type.Literal("cover"),Type.Boolean()]),Type.String()])',
    ],
    ['arktype', arktype, 'type("\'cover\' | boolean").and("string")'],
  ])('%s: puts the union first when every branch says its own type', (_, generate, expected) => {
    expect(generate(label)).toBe(expected)
  })

  it.each<[string, Generate]>([
    ['zod', zod],
    ['valibot', valibot],
    ['effect', effect],
    ['typebox', typebox],
    ['arktype', arktype],
  ])('%s: reads the union alone when the type adds nothing to it', (_, generate) => {
    const oneOf = [{ const: 'a' }, { const: 'b' }]
    expect(generate({ type: 'string', oneOf })).toBe(generate({ oneOf }))
  })

  // On the string wire each member would read the text on its own (Zod's intersection
  // throws on the two values, ArkType refuses an intersection of two morphs).
  const wire: JSONSchema = { type: 'integer', oneOf: [{ minimum: 5 }, { maximum: 1 }] }

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      "z.union([z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(val)?globalThis.Number(val):val,z.number().min(5)),z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(val)?globalThis.Number(val):val,z.number().max(1))])",
    ],
    [
      'valibot',
      valibot,
      "v.pipe(v.unknown(),v.metadata({type:\"integer\",oneOf:[{minimum:5},{maximum:1}]}),v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:'number',minimum:5}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite(),v.minValue(5)),v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:'number',maximum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite(),v.maxValue(1))]))",
    ],
    [
      'effect',
      effect,
      'Schema.Union([Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isGreaterThanOrEqualTo(5)),Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isLessThanOrEqualTo(1))])',
    ],
    [
      'typebox',
      typebox,
      'Type.Union([Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String(),Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number"),(value)=>globalThis.Number(value)>=5,()=>"must be >= 5")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)),Type.Boolean(),Type.Null(),Type.Object({})])),Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String(),Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number"),(value)=>globalThis.Number(value)<=1,()=>"must be <= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)),Type.Boolean(),Type.Null(),Type.Object({})]))])',
    ],
    [
      'arktype',
      arktype,
      'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") }).to("number >= 5"),type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") }).to("number <= 1")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })',
    ],
  ])('%s: reads a node on the string wire as it is written', (_, generate, expected) => {
    expect(generate(wire, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

// A `oneOf` and an `anyOf` on one node both apply to the value, each as a member of its own:
// the union branch of every generator read the `oneOf` alone, so the `anyOf` was dropped
// (#643). On the string wire the node is read as it is written, as a type beside a union is.
describe('a oneOf beside an anyOf (#643)', () => {
  const pair: JSONSchema = {
    oneOf: [{ type: 'string' }, { type: 'integer' }],
    anyOf: [{ type: 'string' }, { type: 'boolean' }],
  }

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.intersection(z.xor([z.string(),z.int()]),z.union([z.string(),z.boolean()]))'],
    [
      'valibot',
      valibot,
      'v.intersect([v.union([v.string(),v.pipe(v.number(),v.integer())]),v.union([v.string(),v.boolean()])])',
    ],
    [
      'effect',
      effect,
      'Schema.Union([Schema.String,Schema.Number.check(Schema.isInt())]).check(Schema.makeFilter((input)=>Schema.is(Schema.Union([Schema.String,Schema.Boolean]))(input)))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.Union([Type.String(),Type.Integer()]),Type.Union([Type.String(),Type.Boolean()])])',
    ],
    ['arktype', arktype, 'type("string | number.integer").and("string | boolean")'],
  ])('%s: reads the two unions as the members of an allOf', (_, generate, expected) => {
    expect(generate(pair)).toBe(expected)
  })

  it('zod: reads the pair on the string wire as it is written', () => {
    expect(
      zod(
        { oneOf: [{ type: 'integer' }, { type: 'boolean' }], anyOf: [{ type: 'null' }] },
        'Schema',
        false,
        { paramIn: 'query' },
      ),
    ).toBe(
      "z.preprocess((val)=>(val==='null'?null:val),z.union([z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()),z.stringbool()]).nullable())",
    )
  })
})

// Every keyword of a node applies to the value. On the string wire a node is read as it is
// written, so the keywords of a number and a string beside a `oneOf` or an `anyOf` were left out,
// and `"9"` passed `maximum: 5` (#845). They are checked on the value the union reads from the
// text, as the members of an `allOf` check it there.
describe('the keywords beside a union on the string wire (#845)', () => {
  const capped: JSONSchema = { anyOf: [{ type: 'integer', minimum: 1 }], maximum: 5 }
  const short: JSONSchema = {
    oneOf: [{ type: 'integer' }, { type: 'string' }],
    maxLength: 3,
    'x-maxLength-message': 'three characters at most',
  }

  it.each<[string, Generate, string, string]>([
    [
      'zod',
      zod,
      "z.union([z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int().min(1))]).check((ctx)=>{const val=ctx.value;if(!((typeof val !== 'number' && typeof val !== 'bigint' || val <= 5))){ctx.issues.push({code:'too_big',origin:typeof val,maximum:5,inclusive:true,input:val,continue:true})}})",
      "z.union([z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()),z.string()]).refine((val) => (typeof val !== 'string' || globalThis.Array.from(val).length <= 3),{error:\"three characters at most\"})",
    ],
    [
      'valibot',
      valibot,
      "v.pipe(v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(1))]),v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input <= 5)))",
      "v.pipe(v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()),v.string()]),v.check((input) => (typeof input !== 'string' || globalThis.Array.from(input).length <= 3),\"three characters at most\"))",
    ],
    [
      'effect',
      effect,
      "Schema.Union([Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(1))]).check(Schema.makeFilter((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input <= 5)))",
      'Schema.Union([Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()),Schema.String]).check(Schema.makeFilter((input) => (typeof input !== \'string\' || globalThis.Array.from(input).length <= 3),{message:"three characters at most"}))',
    ],
    [
      'arktype',
      arktype,
      'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }).narrow((data: unknown) => (typeof data !== \'number\' && typeof data !== \'bigint\' || data <= 5))',
      'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type("string")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }).narrow((data: unknown, ctx) => (typeof data !== \'string\' || globalThis.Array.from(data).length <= 3) || ctx.mustBe("three characters at most"))',
    ],
  ])('%s checks them on the value the union reads', (_, generate, ...expected) => {
    const options = { paramIn: 'query' } as const
    expect([
      generate(capped, 'Schema', false, options),
      generate(short, 'Schema', false, options),
    ]).toStrictEqual(expected)
  })
})
