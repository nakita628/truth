import { describe, expect, it } from 'vite-plus/test'

import { uniqueElementsTest } from '../helper/unique-items.js'
import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

type Generate = (schema: JSONSchema) => string

// `uniqueItems` compares the elements as JSON does: a `Set` held two equal objects or arrays
// apart, so a batch with the same line twice passed (#641). Where reading an element may drop
// a key or fill a default, the elements are compared as they were sent, before the array.
describe('uniqueItems compares the elements by content (#641)', () => {
  const lines: JSONSchema = {
    type: 'array',
    uniqueItems: true,
    items: { type: 'object', properties: { sku: { type: 'string' } } },
  }

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      `z.unknown().refine((val)=>!globalThis.Array.isArray(val)||${uniqueElementsTest('val')}).pipe(z.array(z.object({sku:z.string().exactOptional()})))`,
    ],
    [
      'valibot',
      valibot,
      `v.pipe(v.unknown(),v.check((input) => !globalThis.Array.isArray(input) || ${uniqueElementsTest('input')}),v.array(v.object({sku:v.exactOptional(v.string())})))`,
    ],
    [
      'effect',
      effect,
      'Schema.Array(Schema.Unknown).check(Schema.isUnique()).pipe(Schema.decodeTo(Schema.Array(Schema.Struct({sku:Schema.optionalKey(Schema.String)}))))',
    ],
    [
      'typebox',
      typebox,
      'Type.Array(Type.Object({sku:Type.Optional(Type.String())}),{uniqueItems:true})',
    ],
    [
      'arktype',
      arktype,
      `type(type({"sku?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).array().narrow((data: unknown[]) => ${uniqueElementsTest('data')})`,
    ],
  ])('%s: compares object elements as they were sent', (_, generate, expected) => {
    expect(generate(lines)).toBe(expected)
  })

  it.each<[string, Generate, string]>([
    ['zod', zod, `z.array(z.any()).refine((val)=>${uniqueElementsTest('val')})`],
    [
      'valibot',
      valibot,
      `v.pipe(v.array(v.any()),v.check((input) => ${uniqueElementsTest('input')}))`,
    ],
    ['effect', effect, 'Schema.Array(Schema.Unknown).check(Schema.isUnique())'],
    ['typebox', typebox, 'Type.Array(Type.Any(),{uniqueItems:true})'],
    [
      'arktype',
      arktype,
      `type("unknown[]").narrow((data: unknown[]) => ${uniqueElementsTest('data')})`,
    ],
  ])(
    '%s: compares elements of any value by content, where they are read',
    (_, generate, expected) => {
      expect(generate({ type: 'array', uniqueItems: true })).toBe(expected)
    },
  )

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.array(z.string()).refine((val)=>new globalThis.Set(val).size===val.length)'],
    [
      'valibot',
      valibot,
      'v.pipe(v.array(v.string()),v.check((input) => new globalThis.Set(input).size === input.length))',
    ],
    ['effect', effect, 'Schema.Array(Schema.String).check(Schema.isUnique())'],
    ['typebox', typebox, 'Type.Array(Type.String(),{uniqueItems:true})'],
    [
      'arktype',
      arktype,
      'type("string[]").narrow((data: unknown[]) => new globalThis.Set(data).size === data.length)',
    ],
  ])('%s: keeps the Set for scalar elements', (_, generate, expected) => {
    expect(generate({ type: 'array', uniqueItems: true, items: { type: 'string' } })).toBe(expected)
  })

  const grid: JSONSchema = {
    type: 'array',
    uniqueItems: true,
    'x-uniqueItems-message': 'twice',
    items: { type: 'array', items: { type: 'integer' } },
  }

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      `z.unknown().refine((val)=>!globalThis.Array.isArray(val)||${uniqueElementsTest('val')},{error:"twice"}).pipe(z.array(z.array(z.int())))`,
    ],
    [
      'valibot',
      valibot,
      `v.pipe(v.unknown(),v.check((input) => !globalThis.Array.isArray(input) || ${uniqueElementsTest('input')},"twice"),v.array(v.array(v.pipe(v.number(),v.integer()))))`,
    ],
    [
      'effect',
      effect,
      'Schema.Array(Schema.Unknown).check(Schema.isUnique({message:"twice"})).pipe(Schema.decodeTo(Schema.Array(Schema.Array(Schema.Number.check(Schema.isInt())))))',
    ],
    [
      'arktype',
      arktype,
      `type("number.integer[][]").narrow((data: unknown[], ctx) => ${uniqueElementsTest('data')} || ctx.mustBe("twice"))`,
    ],
  ])('%s: reports x-uniqueItems-message from the check', (_, generate, expected) => {
    expect(generate(grid)).toBe(expected)
  })
})
