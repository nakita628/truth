import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

const text: JSONSchema = { type: 'string' }
const count: JSONSchema = { type: 'number' }

// Every keyword of a schema applies to the value on its own (JSON Schema 2020-12 core §10.2),
// so a `not` beside an `anyOf`, `oneOf` or `allOf` holds as well. The combinator was read and
// the `not` left out (#723).
describe('a not beside a combinator (#723)', () => {
  const scalars: JSONSchema = { anyOf: [text, count], not: { const: 'a' } }
  const listed: JSONSchema = { oneOf: [text, count], not: { enum: ['a', true] } }
  const joined: JSONSchema = {
    allOf: [text, { minLength: 1 }],
    not: { type: 'string', maxLength: 2 },
    'x-not-message': 'three letters or more',
  }

  it.each<[string, (schema: JSONSchema) => string, string, string, string]>([
    [
      'zod',
      zod,
      'z.union([z.string(),z.number()]).refine((val: unknown) => val !== "a")',
      'z.xor([z.string(),z.number()]).refine((val: unknown) => !["a",true].some((item) => item === val))',
      'z.string().min(1).refine((val) => !z.string().max(2).safeParse(val).success,{error:"three letters or more"})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.union([v.string(),v.number()]),v.check((input) => (input as unknown) !== "a"))',
      'v.pipe(v.union([v.string(),v.number()]),v.check((input) => !["a",true].some((item) => item === (input as unknown))))',
      'v.pipe(v.string(),v.minCodePoints(1),v.check((input) => !v.safeParse(v.pipe(v.string(),v.maxCodePoints(2)),input).success,"three letters or more"))',
    ],
    [
      'effect',
      effect,
      'Schema.Union([Schema.String,Schema.Number]).check(Schema.makeFilter((input: unknown) => input !== "a"))',
      'Schema.Union([Schema.String,Schema.Number]).check(Schema.makeFilter((input: unknown) => !["a",true].some((item) => item === input)))',
      'Schema.String.check(Schema.isMinCodePoints(1)).check(Schema.makeFilter((input) => !Schema.is(Schema.String.check(Schema.isMaxCodePoints(2)))(input),{message:"three letters or more"}))',
    ],
    [
      'arktype',
      arktype,
      'type("string | number").narrow((data: unknown) => data !== "a")',
      'type("string | number").narrow((data: unknown) => !["a",true].includes(data as never))',
      'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 1 || ctx.reject({ code: "minLength", rule: 1, actual: globalThis.String(globalThis.Array.from(data).length) })).narrow((data: unknown) => !type("string").narrow((data, ctx) => globalThis.Array.from(data).length <= 2 || ctx.reject({ code: "maxLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data)).describe("three letters or more")',
    ],
    [
      'typebox',
      (schema) => typebox(schema),
      'Type.Intersect([Type.Union([Type.String(),Type.Number()]),Type.Unsafe<unknown>({not:Type.Literal("a")})])',
      'Type.Intersect([Type.Union([Type.String(),Type.Number()]),Type.Unsafe<unknown>({not:Type.Union([Type.Literal("a"),Type.Literal(true)])})])',
      'Type.Intersect([Type.String({minLength:1}),Type.Unsafe<unknown>({not:Type.String({maxLength:2}),errorMessage:{not:"three letters or more"}})])',
    ],
  ])('%s checks what the combinator takes', (_, generate, ...expected) => {
    expect([generate(scalars), generate(listed), generate(joined)]).toStrictEqual(expected)
  })
})

// Zod, Valibot and Effect leave the keys an object does not declare out of what they read, and
// an int64 is read into a bigint, so a `not` checked on the value they give would miss what was
// sent. It is checked on the input there, ahead of the combinator (#723).
describe('a not beside a combinator that changes the value (#723)', () => {
  const cat: JSONSchema = { type: 'object', properties: { meow: text } }
  const dog: JSONSchema = { type: 'object', properties: { bark: text } }
  const pets: JSONSchema = {
    anyOf: [cat, dog],
    not: { type: 'object', additionalProperties: count },
    'x-not-message': 'no numbers',
  }
  const wide: JSONSchema = {
    oneOf: [{ type: 'integer', format: 'int64' }, { type: 'boolean' }],
    not: { enum: [7, 'a'] },
  }

  it.each<[string, (schema: JSONSchema) => string, string, string]>([
    [
      'zod',
      zod,
      'z.unknown().refine((val) => !z.record(z.string(),z.number()).safeParse(val).success,{error:"no numbers"}).pipe(z.union([z.object({meow:z.string().exactOptional()}),z.object({bark:z.string().exactOptional()})]))',
      'z.unknown().refine((val) => ![7,"a"].some((item) => item === val)).pipe(z.xor([z.union([z.bigint(),z.number().int(),z.string().regex(/^-?\\d+$/)]).transform((val)=>globalThis.BigInt(val)).pipe(z.int64()),z.boolean()]))',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.unknown(),v.check((input) => !v.safeParse(v.record(v.string(),v.number()),input).success,"no numbers"),v.union([v.object({meow:v.exactOptional(v.string())}),v.object({bark:v.exactOptional(v.string())})]))',
      'v.pipe(v.unknown(),v.check((input) => ![7,"a"].some((item) => item === input)),v.union([v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n)),v.boolean()]))',
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(Schema.Record(Schema.String,Schema.Number))(input),{message:"no numbers"})).pipe(Schema.decodeTo(Schema.Union([Schema.Struct({meow:Schema.optionalKey(Schema.String)}),Schema.Struct({bark:Schema.optionalKey(Schema.String)})])))',
      'Schema.Unknown.check(Schema.makeFilter((input) => ![7,"a"].some((item) => item === input))).pipe(Schema.decodeTo(Schema.Union([Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n})),Schema.Boolean])))',
    ],
    // ArkType keeps the keys an object does not declare, so there only a bigint is another value.
    [
      'arktype',
      arktype,
      'type(type({"meow?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or(type({"bark?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).narrow((data: unknown) => !type({"[string]":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).allows(data)).describe("no numbers")',
      'type("unknown").narrow((data: unknown) => ![7,"a"].includes(data as never)).pipe(type(type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n))).or("boolean"))',
    ],
  ])('%s checks the value that was sent', (_, generate, ...expected) => {
    expect([generate(pets), generate(wide)]).toStrictEqual(expected)
  })

  it('arktype writes the check as a definition inside a scope', () => {
    expect(
      arktype(
        { anyOf: [text, { type: 'integer', format: 'int64' }], not: { const: 7 } },
        'Schema',
        true,
      ),
    ).toBe(
      '[["unknown",":",(data: unknown) => data !== 7],"|>",["string","|",type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n))]]',
    )
  })

  // A union behind a check is no object, so the unions around it name no discriminator (#381).
  it.each<[string, (schema: JSONSchema) => string, string]>([
    [
      'zod',
      zod,
      'z.xor([z.object({kind:z.literal("none")}),z.unknown().refine((val) => !z.looseObject({}).refine((val)=>["bark"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val).success).pipe(z.union([z.object({kind:z.literal("cat")})]))])',
    ],
    [
      'valibot',
      valibot,
      'v.union([v.object({kind:v.literal("none")}),v.pipe(v.unknown(),v.check((input) => !v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>["bark"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success),v.union([v.object({kind:v.literal("cat")})]))])',
    ],
  ])('%s joins it with other members by trying each', (_, generate, expected) => {
    const kinds: JSONSchema = {
      oneOf: [
        { type: 'object', properties: { kind: { const: 'none' } }, required: ['kind'] },
        {
          anyOf: [{ type: 'object', properties: { kind: { const: 'cat' } }, required: ['kind'] }],
          not: { type: 'object', required: ['bark'] },
        },
      ],
      discriminator: { propertyName: 'kind' },
    }
    expect(generate(kinds)).toBe(expected)
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.union([z.string(),z.number()])'],
    ['valibot', valibot, 'v.union([v.string(),v.number()])'],
    ['effect', effect, 'Schema.Union([Schema.String,Schema.Number])'],
    ['arktype', arktype, '"string | number"'],
  ])('%s leaves out a not it cannot check', (_, generate, expected) => {
    const unknownKeyword = { anyOf: [text, count], not: { note: 1 } } as JSONSchema
    expect(generate(unknownKeyword)).toBe(expected)
  })
})

// Effect asks whether a value is taken with `Schema.is`, which reads the side a value is decoded
// to alone. A `not` checked on the input stands on the other side, so the value is decoded (#723).
describe('effect: a schema that holds a not beside a combinator (#723)', () => {
  const some: JSONSchema = { anyOf: [text, count], not: { const: 'a' } }
  const isSome = (value: string) =>
    `(Schema.decodeUnknownResult(Schema.Union([Schema.String,Schema.Number]).check(Schema.makeFilter((input: unknown) => input !== "a")))(${value})._tag==='Success')`

  const anyObject =
    'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)])'

  it.each<[string, JSONSchema, string]>([
    [
      'a not',
      { not: some },
      `Schema.Unknown.check(Schema.makeFilter((input) => !${isSome('input')}))`,
    ],
    [
      'a condition',
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      { type: 'string', if: some, then: { maxLength: 1 } },
      `Schema.String.check(Schema.makeFilter((input)=>!${isSome('input')}||Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input)))`,
    ],
    [
      'the condition of an object',
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      { type: 'object', if: some, then: some, else: some },
      `${anyObject}.check(Schema.makeFilter((input)=>!${isSome('input')}||${isSome('input')}),Schema.makeFilter((input)=>${isSome('input')}||${isSome('input')}))`,
    ],
    [
      'contains',
      { type: 'array', contains: some },
      `Schema.Array(Schema.Unknown).check(Schema.makeFilter((input)=>input.some((item)=>${isSome('item')})))`,
    ],
    [
      'patternProperties',
      { type: 'object', patternProperties: { '^p': some } },
      `Schema.Record(Schema.String,Schema.Unknown).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^p")).test(key)||${isSome('value')}))(undefined)))`,
    ],
    [
      'dependentSchemas',
      { type: 'object', dependentSchemas: { a: some } },
      `${anyObject}.check(Schema.makeFilter((input)=>!globalThis.Object.hasOwn(input,"a")||${isSome('input')}))`,
    ],
    [
      'the keys beside the declared ones',
      { type: 'object', properties: { a: text }, additionalProperties: some },
      `Schema.StructWithRest(Schema.Struct({a:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.entries(input).every(([key,value])=>["a"].includes(key)||${isSome('value')})))`,
    ],
  ])('%s decodes the value', (_, schema, expected) => {
    expect(effect(schema)).toBe(expected)
  })

  // A member of an `allOf` is read on what the first one left of the value.
  it('checks the not of an allOf member ahead of them all', () => {
    const cat: JSONSchema = { type: 'object', properties: { meow: text } }
    const dog: JSONSchema = { type: 'object', properties: { bark: text } }
    expect(
      effect({
        allOf: [
          cat,
          { anyOf: [dog], not: { type: 'object', required: ['moo'] }, 'x-not-message': 'no cow' },
        ],
      }),
    ).toBe(
      'Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>["moo"].every((key)=>globalThis.Object.hasOwn(input,key)))))(input),{message:"no cow"})).pipe(Schema.decodeTo(Schema.Struct({meow:Schema.optionalKey(Schema.String)}).check(Schema.makeFilter((input)=>Schema.is(Schema.Union([Schema.Struct({bark:Schema.optionalKey(Schema.String)})]))(input)))))',
    )
  })

  // The `not` of a nullable member stands inside its `null`, so lifted out it lets `null` pass.
  it('lets null pass the not of a nullable allOf member', () => {
    expect(effect({ allOf: [{ anyOf: [text], not: { type: 'null' }, nullable: true }] })).toBe(
      'Schema.NullOr(Schema.Union([Schema.String])).check(Schema.makeFilter((input: unknown) => input === null || input !== null))',
    )
  })
})
