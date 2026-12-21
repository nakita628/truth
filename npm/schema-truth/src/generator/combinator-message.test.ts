import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

const oneOf: JSONSchema = {
  oneOf: [{ type: 'string' }, { type: 'number' }],
  'x-error-message': 'boom',
}
const anyOf: JSONSchema = {
  anyOf: [{ type: 'string' }, { type: 'number' }],
  'x-error-message': 'boom',
}

// `x-error-message` is the fallback of a union's slot, as of every other (#321). An `allOf`
// message replaces its members' own messages, so it does not fall back (#380).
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
      'Type.Intersect([Type.Object({a:Type.Optional(Type.String())}),Type.Object({b:Type.Optional(Type.Unknown())})],{unevaluatedProperties:false})',
    )
  })

  it('leaves them out beside members that take other values too', () => {
    expect(
      typebox({ allOf: [{ minLength: 1 }], properties: { b: {} }, unevaluatedProperties: false }),
    ).toBe(
      'Type.Intersect([Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String({minLength:1}),Type.Number(),Type.Boolean(),Type.Null(),Type.Object({})]))],{unevaluatedProperties:false})',
    )
  })
})

// Effect decodes only the combinator of a split that keeps `unevaluatedProperties` (#321).
describe('effect: object keywords beside an allOf with unevaluatedProperties (#321)', () => {
  const schema: JSONSchema = {
    type: 'object',
    allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
    properties: { b: { type: 'string' } },
  }

  it('merges them when unevaluatedProperties holds nothing', () => {
    expect(effect({ ...schema, unevaluatedProperties: true })).toBe(
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])',
    )
  })

  it('joins them to the decoded combinator when it refuses keys', () => {
    expect(effect({ ...schema, unevaluatedProperties: false })).toBe(
      'Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(Schema.toEncoded(Schema.StructWithRest(Schema.Struct({b:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)])))(input))).pipe(Schema.decodeTo(Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["b","a"].includes(k))){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}}return true})).pipe(Schema.decodeTo(Schema.Struct({...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields})))))',
    )
  })
})
