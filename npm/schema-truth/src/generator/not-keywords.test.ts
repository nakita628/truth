import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

// A `not` refuses a value only when its whole schema takes it (JSON Schema 2020-12 core
// §10.2.1.4): `{ type: 'string', maxLength: 1 }` takes `"a"` and not `"ab"`. Read by its
// `type` alone, it refused every string (#591).
describe('not with a keyword beside its type (#591)', () => {
  const short: JSONSchema = { not: { type: 'string', maxLength: 1 } }
  const named: JSONSchema = { type: 'string', not: { type: 'string', enum: ['root'] } }

  it.each<[string, (schema: JSONSchema) => string, string, string]>([
    [
      'zod',
      zod,
      'z.any().refine((val) => !z.string().max(1).safeParse(val).success)',
      "z.string().refine((val) => !z.literal('root').safeParse(val).success)",
    ],
    [
      'valibot',
      valibot,
      'v.custom<unknown>((input) => !v.safeParse(v.pipe(v.string(),v.maxCodePoints(1)),input).success)',
      "v.pipe(v.string(),v.check((input) => !v.safeParse(v.literal('root'),input).success))",
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input)))',
      'Schema.String.check(Schema.makeFilter((input) => !Schema.is(Schema.Literal("root"))(input)))',
    ],
    [
      'arktype',
      arktype,
      'type("unknown").narrow((data: unknown) => !type("string").narrow((data, ctx) => globalThis.Array.from(data).length <= 1 || ctx.reject({ code: "maxLength", rule: 1, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data))',
      `type("string").narrow((data: unknown) => !type("'root'").allows(data))`,
    ],
  ])('%s reads the whole inner schema', (_, generate, expectedShort, expectedNamed) => {
    expect(generate(short)).toBe(expectedShort)
    expect(generate(named)).toBe(expectedNamed)
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, "z.any().refine((val) => typeof val !== 'string')"],
    ['valibot', valibot, "v.custom<unknown>((input) => typeof input !== 'string')"],
    [
      'effect',
      effect,
      "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'string'))",
    ],
    ['arktype', arktype, `type("unknown").narrow((data: unknown) => typeof data !== 'string')`],
  ])(
    '%s keeps the type check for a type with only annotations beside it',
    (_, generate, expected) => {
      expect(
        generate({ not: { type: 'string', description: 'text', 'x-note': 1 } as JSONSchema }),
      ).toBe(expected)
    },
  )
})

// The keywords beside a `not` still hold when no `type` sits among them (JSON Schema 2020-12
// core §10.2.1.4 applies `not` alongside them): a `required` name and its `properties` were
// dropped, and the node was the predicate alone (#653).
describe('the keywords beside a not, with no type (#653)', () => {
  const contact: JSONSchema = {
    properties: { name: { type: 'string' } },
    required: ['name'],
    not: { type: 'null' },
  }
  const code: JSONSchema = { minLength: 2, not: { const: 'ab' } }
  const described: JSONSchema = { description: 'd', not: { type: 'null' } }

  it.each<[string, (schema: JSONSchema) => string, string, string, string]>([
    [
      'zod',
      zod,
      'z.object({name:z.string()}).refine((val) => val !== null)',
      `z.any().check((ctx)=>{const val=ctx.value;if(typeof val!=='string')return;const result=z.string().min(2).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}}).refine((val) => val !== "ab")`,
      'z.any().refine((val) => val !== null).meta({description:"d"})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.object({name:v.string()}),v.check((input) => input !== null))',
      `v.pipe(v.any(),v.check((input)=>(typeof input!=='string'||v.safeParse(v.pipe(v.string(),v.minCodePoints(2)),input).success)),v.check((input) => input !== "ab"))`,
      'v.pipe(v.custom<unknown>((input) => input !== null),v.description("d"))',
    ],
    [
      'effect',
      effect,
      'Schema.Struct({name:Schema.String}).check(Schema.makeFilter((input) => input !== null))',
      `Schema.Unknown.check(Schema.makeFilter((input)=>(typeof input!=='string'||Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input)))).check(Schema.makeFilter((input) => input !== "ab"))`,
      'Schema.Unknown.check(Schema.makeFilter((input) => input !== null)).annotate({description:"d"})',
    ],
    [
      'arktype',
      arktype,
      'type({name:"string"}).narrow((data: unknown) => data !== null)',
      `type("unknown").narrow((data) => (typeof data!=='string' || type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.reject({ code: "minLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).allows(data))).narrow((data: unknown) => data !== "ab")`,
      'type("unknown").narrow((data: unknown) => data !== null).describe("d")',
    ],
    [
      'typebox',
      (schema) => typebox(schema),
      'Type.Intersect([Type.Object({name:Type.String()}),Type.Unsafe<unknown>({not:Type.Null()})])',
      'Type.Intersect([Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String({minLength:2}),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})])),Type.Unsafe<unknown>({not:Type.Literal("ab")})])',
      'Type.Any({not:Type.Null(),description:"d"})',
    ],
  ])('%s keeps them, and leaves a not beside annotations alone', (_, generate, ...expected) => {
    expect([generate(contact), generate(code), generate(described)]).toStrictEqual(expected)
  })
})
