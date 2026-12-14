import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/arktype.js'
import { effect } from './effect/effect.js'
import { valibot } from './valibot/valibot.js'
import { zod } from './zod/zod.js'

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
