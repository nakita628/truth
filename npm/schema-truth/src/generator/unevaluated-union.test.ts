import { describe, expect, it } from 'vite-plus/test'

import { isEvaluatedKeyInline, isInputChecked } from '../helper/unevaluated.js'
import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { effect } from './effect/schema/effect.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { zod } from './zod/schema/zod.js'

const members: readonly JSONSchema[] = [
  { type: 'object', properties: { a: { type: 'string' } } },
  { type: 'object', properties: { d: { type: 'number' } } },
]

// `unevaluatedProperties` beside an `anyOf` / `oneOf` refuses a key no member names (#381).
describe('unevaluatedProperties beside a union (#381)', () => {
  it.each<[string, (schema: JSONSchema) => string, string, string]>([
    [
      'zod',
      zod,
      '(()=>{const Schema=z.xor([z.object({a:z.string().exactOptional()}),z.object({d:z.number().exactOptional()})]);return z.codec(z.any().check((ctx)=>{const o=ctx.value;if(typeof o!==\'object\'||o===null||globalThis.Array.isArray(o))return;for(const k of globalThis.Object.keys(o)){if(!(["a","d"].includes(k))){ctx.issues.push({code:\'unrecognized_keys\',keys:[k],input:{...o},path:[k]})}}}),Schema,{decode:(input)=>input,encode:(output)=>output})})()',
      '(()=>{const Schema=z.union([z.object({a:z.string().exactOptional()}),z.object({d:z.number().exactOptional()})]);return z.codec(z.any().check((ctx)=>{const o=ctx.value;if(typeof o!==\'object\'||o===null||globalThis.Array.isArray(o))return;for(const k of globalThis.Object.keys(o)){if(!(["a","d"].includes(k))){ctx.issues.push({code:\'unrecognized_keys\',keys:[k],input:{...o},path:[k]})}}}),Schema,{decode:(input)=>input,encode:(output)=>output})})()',
    ],
    [
      'valibot',
      valibot,
      "v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;for(const [k,val] of globalThis.Object.entries(o)){if(!([\"a\",\"d\"].includes(k))){addIssue({label:'key',input:k,expected:'never',received:globalThis.JSON.stringify(k),path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}}}),v.union([v.object({a:v.exactOptional(v.string())}),v.object({d:v.exactOptional(v.number())})]))",
      "v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;for(const [k,val] of globalThis.Object.entries(o)){if(!([\"a\",\"d\"].includes(k))){addIssue({label:'key',input:k,expected:'never',received:globalThis.JSON.stringify(k),path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}}}),v.union([v.object({a:v.exactOptional(v.string())}),v.object({d:v.exactOptional(v.number())})]))",
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["a","d"].includes(k))){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}}return true})).pipe(Schema.decodeTo(Schema.Union([Schema.Struct({a:Schema.optionalKey(Schema.String)}),Schema.Struct({d:Schema.optionalKey(Schema.Number)})])))',
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["a","d"].includes(k))){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}}return true})).pipe(Schema.decodeTo(Schema.Union([Schema.Struct({a:Schema.optionalKey(Schema.String)}),Schema.Struct({d:Schema.optionalKey(Schema.Number)})])))',
    ],
    [
      'typebox',
      typebox,
      'Type.Refine(Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)),()=>"must not have unevaluated properties")',
      'Type.Refine(Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)),()=>"must not have unevaluated properties")',
    ],
    [
      'arktype',
      arktype,
      'type(type(type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or(type({"d?":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))).and({"[/^(?!(?:a|d)$)/]":"never"})',
      'type(type(type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or(type({"d?":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))).and({"[/^(?!(?:a|d)$)/]":"never"})',
    ],
  ])('%s: oneOf and anyOf', (_, generate, expected1, expected2) => {
    expect(generate({ oneOf: members, unevaluatedProperties: false })).toBe(expected1)
    expect(generate({ anyOf: members, unevaluatedProperties: false })).toBe(expected2)
  })

  it('arktype: lets other values through beside a member that takes them', () => {
    expect(arktype({ anyOf: [{ type: 'string' }, ...members], unevaluatedProperties: false })).toBe(
      'type(type(type("string").or(type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))).or(type({"d?":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))).and(type({"[/^(?!(?:a|d)$)/]":"never"}).or("string | number | boolean | null | unknown[] | bigint"))',
    )
  })

  it('arktype: joins the other value types as a scope tuple in scope mode', () => {
    const code = arktype(
      {
        anyOf: [{ type: 'string' }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      },
      'Root',
      true,
    )
    expect(code.endsWith(',"|","string | number | boolean | null | unknown[] | bigint"]]')).toBe(
      true,
    )
    expect(code).toBe(
      '[[["string","|",[{"a?":"string"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]],"|",[{"d?":"number"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]],"&",[[{"[/^x/]":"string"},"&",{"[/^(?!(?:a|d)$)(?![\\\\s\\\\S]*?(?:^x))/]":"never"}],"|","string | number | boolean | null | unknown[] | bigint"]]',
    )
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.xor(['],
    ['valibot', valibot, 'v.union(['],
  ])(
    '%s: a discriminated oneOf with a key-checked union member is no discriminated union',
    (_, generate, expected) => {
      const code = generate({
        discriminator: { propertyName: 'k' },
        oneOf: [
          { anyOf: members, unevaluatedProperties: false },
          { type: 'object', properties: { k: { const: 'b' } } },
        ],
      })
      expect(code.startsWith(expected)).toBe(true)
    },
  )

  it('typebox: reports x-unevaluatedProperties-message', () => {
    expect(
      typebox({
        oneOf: members,
        unevaluatedProperties: false,
        'x-unevaluatedProperties-message': 'no extra keys',
      }),
    ).toBe(
      'Type.Refine(Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)),()=>"no extra keys")',
    )
  })

  it('typebox: leaves an unevaluatedProperties schema unread', () => {
    expect(typebox({ oneOf: members, unevaluatedProperties: { type: 'string' } })).toBe(
      'Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})])],{unevaluatedProperties:Type.String()})',
    )
  })
})

describe('isEvaluatedKeyInline (#381)', () => {
  it.each<[{ names: string[]; patterns: string[] }, string]>([
    [
      { names: ['a'], patterns: ['^x-'] },
      '["a"].includes(key)||new globalThis.RegExp("^x-").test(key)',
    ],
    [{ names: [], patterns: [] }, 'false'],
  ])('%j -> %s', (evaluated, expected) => {
    expect(isEvaluatedKeyInline(evaluated, 'key')).toBe(expected)
  })
})

describe('effect: keys beside a union with unevaluatedProperties and a default (#387 review)', () => {
  it('keeps the default outside the key check, so the key stays optional', () => {
    const code = effect({
      type: 'object',
      properties: {
        p: {
          oneOf: members,
          properties: { b: { type: 'string' } },
          default: { a: 'x' },
          unevaluatedProperties: false,
        },
      },
    })
    expect(code.endsWith(').pipe(Schema.withDecodingDefault(Effect.succeed({"a":"x"})))})')).toBe(
      true,
    )
  })

  it.each<[JSONSchema, boolean]>([
    [{ oneOf: members, unevaluatedProperties: true }, false],
    [{ oneOf: members, unevaluatedProperties: {} }, false],
    [{ oneOf: members, unevaluatedProperties: false }, true],
    [{ allOf: members, patternProperties: { '^x': { type: 'string' } } }, true],
    [{ anyOf: members, not: { type: 'null' } }, true],
    [{ anyOf: members }, false],
    [{ type: 'string', not: { const: 'a' } }, false],
  ])('isInputChecked(%o) -> %s', (schema, expected) => {
    expect(isInputChecked(schema)).toBe(expected)
  })
})

describe('key keywords beside a union (#388)', () => {
  it('arktype: holds the key guard on a wire union', () => {
    expect(
      arktype(
        { anyOf: [{ type: 'integer' }, ...members], unevaluatedProperties: false },
        'X',
        false,
        { paramIn: 'query' },
      ),
    ).toBe(
      'type(type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type({"a?":"string"}),type({"d?":type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") })})]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })).and(type({"[/^(?!(?:a|d)$)/]":"never"}).or("string | number | boolean | null | unknown[] | bigint"))',
    )
  })

  it('arktype: reads a key value on the wire without coercion', () => {
    const code = arktype(
      {
        anyOf: [{ type: 'integer' }, ...members],
        patternProperties: { '^x': { type: 'integer' } },
        unevaluatedProperties: false,
      },
      'X',
      false,
      { paramIn: 'query' },
    )
    expect(code).toBe(
      'type(type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type({"a?":"string"}),type({"d?":type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") })})]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })).and(type(type({"[/^x/]":"number.integer"}).and({"[/^(?!(?:a|d)$)(?![\\\\s\\\\S]*?(?:^x))/]":"never"})).or("string | number | boolean | null | unknown[] | bigint"))',
    )
  })

  it.each<[string, JSONSchema, string]>([
    [
      'keywords',
      {
        anyOf: [{ type: 'integer' }, ...members],
        properties: { b: { type: 'integer' } },
        required: ['b'],
        unevaluatedProperties: false,
      },
      'Type.Refine(Type.Union([Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)),Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)))})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["b","a","d"].includes(key)),()=>"must not have unevaluated properties")',
    ],
    [
      'patterns',
      {
        anyOf: [{ type: 'integer' }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      },
      'Type.Refine(Type.Union([Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)),Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)))})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)||new globalThis.RegExp("^x").test(key)),()=>"must not have unevaluated properties")',
    ],
  ])('typebox: leaves the %s beside a wire union as they were', (_, schema, expected) => {
    const code = typebox(schema, 'X', false, { paramIn: 'query' })
    expect(code.startsWith('Type.Refine(Type.Union([')).toBe(true)
    expect(code).toBe(expected)
  })

  it('typebox: holds pattern values beside the union', () => {
    expect(
      typebox({
        oneOf: members,
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      }),
    ).toBe(
      'Type.Refine(Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),Type.Object({},{patternProperties:{"^x":Type.String()}})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)||new globalThis.RegExp("^x").test(key)),()=>"must not have unevaluated properties")',
    )
  })

  it('typebox: holds pattern values when every key is evaluated', () => {
    expect(
      typebox({
        oneOf: [{ type: 'object', additionalProperties: true }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      }),
    ).toBe(
      'Type.Intersect([Type.Union([Type.Record(Type.String(),Type.Any()),Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),Type.Object({},{patternProperties:{"^x":Type.String()}})])',
    )
  })

  it('typebox: checks the keywords beside a union whose members take other values', () => {
    expect(
      typebox({
        anyOf: [{ type: 'string' }, ...members],
        properties: { b: { type: 'number' } },
        required: ['b'],
        unevaluatedProperties: false,
      }),
    ).toBe(
      'Type.Intersect([Type.Union([Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Any()),Type.BigInt(),Type.Object({b:Type.Number()})]),Type.Refine(Type.Union([Type.String(),Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),(value)=>typeof value!==\'object\'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>["b","a","d"].includes(key)),()=>"must not have unevaluated properties")])',
    )
  })
})

describe('typebox: unevaluatedProperties holding a schema beside a union (#392)', () => {
  it.each<[string, JSONSchema, string]>([
    [
      'puts it on an intersection around the union',
      { oneOf: members, unevaluatedProperties: { type: 'string' } },
      'Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})])],{unevaluatedProperties:Type.String()})',
    ],
    [
      'holds the patterns beside it in the same intersection',
      {
        anyOf: members,
        patternProperties: { '^x-': { type: 'boolean' } },
        unevaluatedProperties: { type: 'string' },
      },
      'Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),Type.Object({},{patternProperties:{"^x-":Type.Boolean()}})],{unevaluatedProperties:Type.String()})',
    ],
    [
      'leaves an empty schema out',
      { anyOf: members, unevaluatedProperties: {} },
      'Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})])',
    ],
  ])('%s', (_, schema, expected) => {
    expect(typebox(schema)).toBe(expected)
  })
})
