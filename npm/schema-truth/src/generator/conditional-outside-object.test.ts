import { describe, expect, it } from 'vite-plus/test'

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
