import { describe, expect, it } from 'vite-plus/test'

import { sanitizeSchema } from '../helper/index.js'
import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

// `if` / `then` / `else` hold for any instance (JSON Schema 2020-12 core §10.2.2). Only the
// object builders read them, so on a string or a number they were left out (#592).
describe('a conditional on a node that is not an object (#592)', () => {
  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
  const short: JSONSchema = { type: 'string', if: { maxLength: 1 }, then: { pattern: '^x$' } }
  const stepped: JSONSchema = {
    type: 'integer',
    if: { minimum: 10 },
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    then: { multipleOf: 5 },
    else: { maximum: 3 },
    'x-then-message': 'step of 5',
    'x-else-message': 'at most 3',
  }

  it.each<[string, (schema: JSONSchema) => string, string, string]>([
    [
      'zod',
      zod,
      'z.string().refine((val)=>!z.string().max(1).safeParse(val).success||z.string().regex(/^x$/).safeParse(val).success)',
      'z.int().refine((val)=>!z.int().min(10).safeParse(val).success||z.int().multipleOf(5).safeParse(val).success,{error:"step of 5"}).refine((val)=>z.int().min(10).safeParse(val).success||z.int().max(3).safeParse(val).success,{error:"at most 3"})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.string(),v.check((input)=>!v.safeParse(v.pipe(v.string(),v.maxCodePoints(1)),input).success||v.safeParse(v.pipe(v.string(),v.regex(/^x$/)),input).success))',
      'v.pipe(v.number(),v.integer(),v.check((input)=>!v.safeParse(v.pipe(v.number(),v.integer(),v.minValue(10)),input).success||v.safeParse(v.pipe(v.number(),v.integer(),v.multipleOf(5)),input).success,"step of 5"),v.check((input)=>v.safeParse(v.pipe(v.number(),v.integer(),v.minValue(10)),input).success||v.safeParse(v.pipe(v.number(),v.integer(),v.maxValue(3)),input).success,"at most 3"))',
    ],
    [
      'effect',
      effect,
      'Schema.String.check(Schema.makeFilter((input)=>!Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input)||Schema.is(Schema.String.check(Schema.isPattern(/^x$/)))(input)))',
      'Schema.Number.check(Schema.isInt()).check(Schema.makeFilter((input)=>!Schema.is(Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(10)))(input)||Schema.is(Schema.Number.check(Schema.isInt(),Schema.isMultipleOf(5)))(input),{message:"step of 5"}),Schema.makeFilter((input)=>Schema.is(Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(10)))(input)||Schema.is(Schema.Number.check(Schema.isInt(),Schema.isLessThanOrEqualTo(3)))(input),{message:"at most 3"}))',
    ],
    [
      'arktype',
      arktype,
      'type("string").narrow((data: unknown) => !type("string").narrow((data, ctx) => globalThis.Array.from(data).length <= 1 || ctx.reject({ code: "maxLength", rule: 1, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data) || type("string").and(/^x$/).allows(data))',
      'type("number.integer").narrow((data: unknown, ctx) => !type("number.integer >= 10").allows(data) || type("number.integer % 5").allows(data) || ctx.mustBe("step of 5")).narrow((data: unknown, ctx) => type("number.integer >= 10").allows(data) || type("number.integer <= 3").allows(data) || ctx.mustBe("at most 3"))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.String(),Type.Unsafe<unknown>({if:Type.String({maxLength:1}),then:Type.String({pattern:"^x$"})})])',
      'Type.Intersect([Type.Integer(),Type.Unsafe<unknown>({if:Type.Integer({minimum:10}),then:Type.Integer({multipleOf:5}),else:Type.Integer({maximum:3}),errorMessage:{then:"step of 5",else:"at most 3"}})])',
    ],
  ])(
    '%s checks the value against the branch the condition selects',
    (_, generate, expectedShort, expectedStepped) => {
      expect(generate(short)).toBe(expectedShort)
      expect(generate(stepped)).toBe(expectedStepped)
    },
  )

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.string()'],
    ['valibot', valibot, 'v.string()'],
    ['effect', effect, 'Schema.String'],
    ['arktype', arktype, '"string"'],
    ['typebox', typebox, 'Type.String()'],
  ])('%s leaves an `if` with no branch out', (_, generate, expected) => {
    expect(generate({ type: 'string', if: { maxLength: 1 } })).toBe(expected)
  })
})

// A node with no `type` takes values of every type, and its conditional holds for each of them.
// Read as an object's, it was left out for a string or a number (#723).
describe('a conditional with no type beside it (#723)', () => {
  const text: JSONSchema = { type: 'string' }
  const bare: JSONSchema = {
    if: text,
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    then: { type: 'string', minLength: 2 },
  }
  const union: JSONSchema = {
    anyOf: [text, { type: 'number' }],
    if: text,
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    then: { type: 'string', minLength: 2 },
    else: { type: 'number', minimum: 2 },
    'x-then-message': 'two letters',
    'x-error-message': 'no such value',
  }
  // `properties` says nothing of a value that is not an object.
  const keyed: JSONSchema = {
    enum: ['a', 1],
    if: text,
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    then: { properties: { b: text } },
  }

  it.each<[string, (schema: JSONSchema) => string, string, string, string]>([
    [
      'zod',
      zod,
      'z.any().refine((val)=>!z.string().safeParse(val).success||z.string().min(2).safeParse(val).success)',
      'z.union([z.string(),z.number()],{error:"no such value"}).refine((val)=>!z.string().safeParse(val).success||z.string().min(2).safeParse(val).success,{error:"two letters"}).refine((val)=>z.string().safeParse(val).success||z.number().min(2).safeParse(val).success,{error:"no such value"})',
      'z.union([z.literal("a"),z.literal(1)]).refine((val)=>!z.string().safeParse(val).success||z.union([z.object({b:z.string().exactOptional()}),z.any().refine((val) => typeof val !== \'object\' || val === null || globalThis.Array.isArray(val))]).safeParse(val).success)',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.any(),v.check((input)=>!v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.string(),v.minCodePoints(2)),input).success))',
      'v.pipe(v.union([v.string(),v.number()],"no such value"),v.check((input)=>!v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.string(),v.minCodePoints(2)),input).success,"two letters"),v.check((input)=>v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.number(),v.minValue(2)),input).success,"no such value"))',
      'v.pipe(v.union([v.literal("a"),v.literal(1)]),v.check((input)=>!v.safeParse(v.string(),input).success||v.safeParse(v.union([v.object({b:v.exactOptional(v.string())}),v.custom<unknown>((input) => typeof input !== \'object\' || input === null || globalThis.Array.isArray(input))]),input).success))',
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input)=>!Schema.is(Schema.String)(input)||Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input)))',
      'Schema.Union([Schema.String,Schema.Number]).annotate({message:"no such value"}).check(Schema.makeFilter((input)=>!Schema.is(Schema.String)(input)||Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input),{message:"two letters"}),Schema.makeFilter((input)=>Schema.is(Schema.String)(input)||Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(2)))(input),{message:"no such value"}))',
      `Schema.Literals(["a",1]).check(Schema.makeFilter((input)=>!Schema.is(Schema.String)(input)||Schema.is(Schema.Union([Schema.Struct({b:Schema.optionalKey(Schema.String)}),Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'object' || input === null || globalThis.Array.isArray(input)))]))(input)))`,
    ],
    [
      'arktype',
      arktype,
      'type("unknown").narrow((data: unknown) => !type("string").allows(data) || type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.reject({ code: "minLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data))',
      'type("string | number").describe("no such value").narrow((data: unknown, ctx) => !type("string").allows(data) || type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.reject({ code: "minLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data) || ctx.mustBe("two letters")).narrow((data: unknown, ctx) => type("string").allows(data) || type("number >= 2").allows(data) || ctx.mustBe("no such value"))',
      `type("'a' | 1").narrow((data: unknown) => !type("string").allows(data) || type(type({"b?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or(type("unknown").narrow((data: unknown) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data))).allows(data))`,
    ],
    // TypeBox has no `not`, so a value that is not an object is one of every other type.
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.Any(),Type.Unsafe<unknown>({if:Type.String(),then:Type.String({minLength:2})})])',
      'Type.Intersect([Type.Union([Type.String(),Type.Number()],{errorMessage:"no such value"}),Type.Unsafe<unknown>({if:Type.String(),then:Type.String({minLength:2}),else:Type.Number({minimum:2}),errorMessage:{then:"two letters",else:"no such value"}})])',
      'Type.Intersect([Type.Union([Type.Literal("a"),Type.Literal(1)]),Type.Unsafe<unknown>({if:Type.String(),then:Type.Union([Type.Object({b:Type.Optional(Type.String())}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Any())])})])',
    ],
  ])('%s checks a value of any type', (_, generate, ...expected) => {
    expect([generate(bare), generate(union), generate(keyed)]).toStrictEqual(expected)
  })

  // A document hands one beside a combinator over as a member of an `allOf`, messages and all.
  it.each<[string, (schema: JSONSchema) => string, string]>([
    [
      'zod',
      zod,
      'z.intersection(z.union([z.string(),z.number()],{error:"no such value"}),z.any().refine((val)=>!z.string().safeParse(val).success||z.string().min(2).safeParse(val).success,{error:"two letters"}).refine((val)=>z.string().safeParse(val).success||z.number().min(2).safeParse(val).success,{error:"no such value"}) as z.ZodType<unknown>)',
    ],
    [
      'valibot',
      valibot,
      'v.intersect([v.union([v.string(),v.number()],"no such value"),v.pipe(v.unknown(),v.check((input)=>!v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.string(),v.minCodePoints(2)),input).success,"two letters"),v.check((input)=>v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.number(),v.minValue(2)),input).success,"no such value"))])',
    ],
    [
      'effect',
      effect,
      'Schema.Union([Schema.String,Schema.Number]).annotate({message:"no such value"}).check(Schema.makeFilter((input)=>!Schema.is(Schema.String)(input)||Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input),{message:"two letters"}),Schema.makeFilter((input)=>Schema.is(Schema.String)(input)||Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(2)))(input),{message:"no such value"}))',
    ],
    [
      'arktype',
      arktype,
      'type(type("string | number").describe("no such value")).and(type("unknown").narrow((data: unknown, ctx) => !type("string").allows(data) || type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.reject({ code: "minLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data) || ctx.mustBe("two letters")).narrow((data: unknown, ctx) => type("string").allows(data) || type("number >= 2").allows(data) || ctx.mustBe("no such value")))',
    ],
    [
      'typebox',
      typebox,
      'Type.Intersect([Type.Union([Type.String(),Type.Number()],{errorMessage:"no such value"}),Type.Intersect([Type.Unknown(),Type.Unsafe<unknown>({if:Type.String(),then:Type.String({minLength:2}),else:Type.Number({minimum:2}),errorMessage:{then:"two letters",else:"no such value"}})])])',
    ],
  ])('%s reports the message of the branch beside a union', (_, generate, expected) => {
    expect(generate(sanitizeSchema(union))).toBe(expected)
  })

  // The checks of a branch are the ones it is generated with, whatever text a pattern holds.
  it('effect keeps the message beside a pattern with an open bracket', () => {
    const schema: JSONSchema = {
      allOf: [
        { anyOf: [text, { type: 'number' }] },
        {
          if: text,
          // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
          then: { type: 'string', pattern: String.raw`\(` },
          'x-then-message': 'an open bracket',
        },
      ],
    }
    expect(effect(schema)).toBe(
      String.raw`Schema.Union([Schema.String,Schema.Number]).check(Schema.makeFilter((input)=>!Schema.is(Schema.String)(input)||Schema.is(Schema.String.check(Schema.isPattern(/\(/)))(input),{message:"an open bracket"}))`,
    )
  })

  it('effect keeps the messages of a conditional on keys beside a union of objects', () => {
    const keys = { type: 'object', properties: { a: text, b: text } } satisfies JSONSchema
    const pair: JSONSchema = {
      anyOf: [keys],
      if: { required: ['a'] },
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      then: { required: ['b'] },
      'x-then-message': 'b goes with a',
    }
    expect(effect(sanitizeSchema(pair))).toBe(
      `Schema.Union([Schema.Struct({a:Schema.optionalKey(Schema.String),b:Schema.optionalKey(Schema.String)})]).check(Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!Schema.is(Schema.Unknown.check(Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>["a"].every((key)=>globalThis.Object.hasOwn(input,key)))))(input))))(input)||Schema.is(Schema.Unknown.check(Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>["b"].every((key)=>globalThis.Object.hasOwn(input,key)))))(input))))(input))))(input),{message:"b goes with a"}))`,
    )
  })
})

// `x-catch` and `x-fallback` stand in for whatever the node refuses, a branch included.
describe('a fallback beside a conditional', () => {
  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
  const short: JSONSchema = { if: { type: 'string' }, then: { type: 'string', minLength: 2 } }

  it.each<[string, string, string]>([
    [
      'with no type',
      zod({ ...short, 'x-catch': 'ok' }),
      'z.any().refine((val)=>!z.string().safeParse(val).success||z.string().min(2).safeParse(val).success).catch("ok")',
    ],
    [
      'with a type, a default and a description',
      zod({ ...short, type: 'string', default: 'abc', description: 'd', 'x-catch': 'ok' }),
      'z.string().default("abc").meta({description:"d"}).refine((val)=>!z.string().safeParse(val).success||z.string().min(2).safeParse(val).success).catch("ok")',
    ],
    [
      'of Valibot',
      valibot({ ...short, 'x-fallback': 'ok' }),
      'v.fallback(v.pipe(v.any(),v.check((input)=>!v.safeParse(v.string(),input).success||v.safeParse(v.pipe(v.string(),v.minCodePoints(2)),input).success)),"ok")',
    ],
  ])('stands in for a value a branch refuses, %s', (_, generated, expected) => {
    expect(generated).toBe(expected)
  })
})
