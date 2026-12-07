import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/arktype.js'
import { schemaToArktype } from './arktype/index.js'
import { effect } from './effect/effect.js'
import { typebox } from './typebox/typebox.js'
import { valibot } from './valibot/valibot.js'
import { zod } from './zod/zod.js'

const oneOf: JSONSchema = {
  oneOf: [{ type: 'string' }, { type: 'number' }],
  'x-error-message': 'boom',
}
const anyOf: JSONSchema = {
  anyOf: [{ type: 'string' }, { type: 'number' }],
  'x-error-message': 'boom',
}
const allOf: JSONSchema = {
  allOf: [{ type: 'string' }, { type: 'number' }],
  'x-error-message': 'boom',
}

// `x-error-message` is the fallback of every slot, a combinator's included (#321).
describe('x-error-message beside a combinator (#321)', () => {
  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.xor([z.string(),z.number()],{error:"boom"})'],
    ['valibot', valibot, 'v.union([v.string(),v.number()],"boom")'],
    ['effect', effect, 'Schema.Union([Schema.String,Schema.Number]).annotate({message:"boom"})'],
    ['typebox', typebox, 'Type.Union([Type.String(),Type.Number()],{errorMessage:"boom"})'],
    ['arktype', arktype, 'type("string | number").describe("boom")'],
  ])('%s: oneOf', (_, generate, expected) => {
    expect(generate(oneOf)).toBe(expected)
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.union([z.string(),z.number()],{error:"boom"})'],
    ['valibot', valibot, 'v.union([v.string(),v.number()],"boom")'],
    ['effect', effect, 'Schema.Union([Schema.String,Schema.Number]).annotate({message:"boom"})'],
    ['typebox', typebox, 'Type.Union([Type.String(),Type.Number()],{errorMessage:"boom"})'],
    ['arktype', arktype, 'type("string | number").describe("boom")'],
  ])('%s: anyOf', (_, generate, expected) => {
    expect(generate(anyOf)).toBe(expected)
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.union([z.string(),z.number()],{error:"own"})'],
    ['valibot', valibot, 'v.union([v.string(),v.number()],"own")'],
    ['typebox', typebox, 'Type.Union([Type.String(),Type.Number()],{errorMessage:"own"})'],
  ])('%s: x-anyOf-message comes first', (_, generate, expected) => {
    expect(generate({ ...anyOf, 'x-anyOf-message': 'own' })).toBe(expected)
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'ctx.issues.push({...issue,input:issue.input,message:"boom"})'],
    ['valibot', valibot, 'addIssue({message:"boom",path:issue.path})'],
    ['effect', effect, '(input),{message:"boom"}))'],
  ])('%s: allOf', (_, generate, expected) => {
    expect(generate(allOf)).toContain(expected)
  })

  it('typebox: allOf', () => {
    expect(typebox(allOf)).toBe(
      'Type.Intersect([Type.String(),Type.Number()],{errorMessage:"boom"})',
    )
  })

  it('arktype: allOf at the root', () => {
    expect(schemaToArktype({ ...allOf, title: 'A' })).toContain(
      'ctx.reject({ message: "boom", path: issue.path })',
    )
  })
})

// TypeBox reads `unevaluatedProperties` against the intersection's members only (#321).
describe('typebox: the node properties beside an allOf with unevaluatedProperties (#321)', () => {
  it('joins them to the intersection as a member', () => {
    expect(
      typebox({
        allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
        properties: { b: {} },
        unevaluatedProperties: false,
      }),
    ).toBe(
      'Type.Intersect([Type.Object({a:Type.Optional(Type.String())}),Type.Object({b:Type.Optional(Type.Any())})],{unevaluatedProperties:false})',
    )
  })
})
