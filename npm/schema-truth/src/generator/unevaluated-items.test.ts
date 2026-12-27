import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

type Generate = (schema: JSONSchema) => string

// Without `items`, every element of an array meets `unevaluatedItems`, and `items: false`
// takes no element. Every generator but ArkType read the element as `items` alone, so both
// took `[1]` (#640).
describe('the element of an array without items (#640)', () => {
  const lines: JSONSchema = {
    type: 'array',
    unevaluatedItems: {
      type: 'object',
      required: ['sku'],
      properties: { sku: { type: 'string' } },
    },
  }

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.array(z.object({sku:z.string()}))'],
    ['valibot', valibot, 'v.array(v.object({sku:v.string()}))'],
    ['effect', effect, 'Schema.Array(Schema.Struct({sku:Schema.String}))'],
    ['typebox', typebox, 'Type.Array(Type.Object({sku:Type.String()}))'],
    ['arktype', arktype, 'type(type({sku:"string"})).array()'],
  ])('%s: holds every element to unevaluatedItems', (_, generate, expected) => {
    expect(generate(lines)).toBe(expected)
  })

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.array(z.never())'],
    ['valibot', valibot, 'v.array(v.never())'],
    ['effect', effect, 'Schema.Array(Schema.Never)'],
    ['typebox', typebox, 'Type.Array(Type.Never())'],
    ['arktype', arktype, 'type([])'],
  ])('%s: takes no element for items: false', (_, generate, expected) => {
    expect(generate({ type: 'array', items: false })).toBe(expected)
  })

  it.each<[string, Generate, string]>([
    ['zod', zod, 'z.array(z.any())'],
    ['valibot', valibot, 'v.array(v.any())'],
    ['effect', effect, 'Schema.Array(Schema.Unknown)'],
    ['typebox', typebox, 'Type.Array(Type.Any())'],
    ['arktype', arktype, '"unknown[]"'],
  ])('%s: leaves every element open for items: true', (_, generate, expected) => {
    expect(generate({ type: 'array', items: true, unevaluatedItems: false })).toBe(expected)
  })

  it.each<[string, Generate, string]>([
    [
      'zod',
      zod,
      'z.array(z.union([z.string(),z.number()])).refine((val)=>{const Schema=z.string();return val.some((item)=>Schema.safeParse(item).success)})',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.array(v.union([v.string(),v.number()])),v.check((input)=>input.some((item)=>v.safeParse(v.string(),item).success)))',
    ],
    [
      'effect',
      effect,
      'Schema.Array(Schema.Union([Schema.String,Schema.Number])).check(Schema.makeFilter((input)=>input.some((item)=>Schema.is(Schema.String)(item))))',
    ],
    [
      'typebox',
      typebox,
      'Type.Array(Type.Union([Type.String(),Type.Number()]),{contains:Type.String()})',
    ],
    [
      'arktype',
      arktype,
      'type("string | number").array().narrow((data: unknown[]) => data.some((item) => type("string").allows(item)))',
    ],
  ])('%s: holds an element to contains or unevaluatedItems', (_, generate, expected) => {
    expect(
      generate({
        type: 'array',
        contains: { type: 'string' },
        unevaluatedItems: { type: 'number' },
      }),
    ).toBe(expected)
  })

  it('typebox: reports x-unevaluatedItems-message from the element check', () => {
    expect(
      typebox({ type: 'array', unevaluatedItems: false, 'x-unevaluatedItems-message': 'no more' }),
    ).toBe('Type.Array(Type.Never(),{errorMessage:{items:"no more",unevaluatedItems:"no more"}})')
  })
})
