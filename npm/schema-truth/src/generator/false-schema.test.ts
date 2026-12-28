import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { ajv } from './ajv/schema/ajv.js'
import { schemaToArktype } from './arktype/index.js'
import { arktype } from './arktype/schema/arktype.js'
import { schemaToEffect } from './effect/index.js'
import { effect } from './effect/schema/effect.js'
import { schemaToTypebox } from './typebox/index.js'
import { typebox } from './typebox/schema/typebox.js'
import { valibot } from './valibot/schema/valibot.js'
import { yup } from './yup/schema/yup.js'
import { schemaToZod } from './zod/index.js'
import { zod } from './zod/schema/zod.js'

// The boolean schema `false` matches no value, and `true` matches any (JSON Schema 2020-12
// core §4.3.2). The document is parsed JSON, so a boolean sits where the type says a schema
// object; it is cast here as the parser hands it over.
function parsed(schema: unknown) {
  return schema as JSONSchema
}

const generators: readonly (readonly [string, (schema: JSONSchema) => string])[] = [
  ['zod', zod],
  ['valibot', valibot],
  ['effect', effect],
  ['typebox', (schema) => typebox(schema)],
  ['arktype', arktype],
  ['ajv', ajv],
]

describe('a boolean schema (#649)', () => {
  it.each<[string, string, string]>([
    ['zod', 'z.never()', 'z.any()'],
    ['valibot', 'v.never()', 'v.any()'],
    ['effect', 'Schema.Never', 'Schema.Unknown'],
    ['typebox', 'Type.Never()', 'Type.Any()'],
    ['arktype', '"never"', '"unknown"'],
    ['ajv', 'false', '{}'],
  ])('%s refuses every value for false and takes any for true', (name, never, any) => {
    const generate = generators.find(([target]) => target === name)?.[1]
    expect(generate?.(parsed(false))).toBe(never)
    expect(generate?.(parsed(true))).toBe(any)
  })

  it('yup has no schema that refuses every value, so false falls back to yup.mixed()', () => {
    expect(yup(parsed(false))).toBe('yup.mixed()')
  })

  // A request schema that retires a field: it may be left out, and sent it is refused.
  const retired = parsed({
    type: 'object',
    properties: { name: { type: 'string' }, legacyId: false },
    required: ['name'],
    additionalProperties: false,
  })

  it.each<[string, string]>([
    ['zod', 'z.strictObject({name:z.string(),legacyId:z.never().exactOptional()})'],
    ['valibot', 'v.strictObject({name:v.string(),legacyId:v.exactOptional(v.never())})'],
    [
      'effect',
      'Schema.StructWithRest(Schema.Struct({name:Schema.String,legacyId:Schema.optionalKey(Schema.Never)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).every((key)=>["name","legacyId"].includes(key))))',
    ],
    [
      'typebox',
      'Type.Object({name:Type.String(),legacyId:Type.Optional(Type.Never())},{additionalProperties:false})',
    ],
    [
      'arktype',
      'type({name:"string","legacyId?":"never","+":"reject"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    ['ajv', `{type:'object',properties:{name:{type:'string'},legacyId:false},required:["name"]}`],
  ])('%s refuses a property whose schema is false', (name, expected) => {
    const generate = generators.find(([target]) => target === name)?.[1]
    expect(generate?.(retired)).toBe(expected)
  })

  // An `if`, `then`, `else` or `contains` that is `false` was read as absent: its check was
  // dropped.
  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
  const thenFalse = parsed({ type: 'object', if: true, then: false })
  const ifFalse = parsed({ type: 'object', if: false, else: false })
  const containsFalse = parsed({ type: 'array', items: { type: 'string' }, contains: false })

  it.each<[string, string, string]>([
    [
      'zod',
      'z.looseObject({}).refine((val)=>!z.any().safeParse(val).success||z.never().safeParse(val).success)',
      'z.looseObject({}).refine((val)=>z.never().safeParse(val).success||z.never().safeParse(val).success)',
    ],
    [
      'valibot',
      'v.pipe(v.looseObject({}),v.check((input)=>!v.safeParse(v.any(),input).success||v.safeParse(v.never(),input).success))',
      'v.pipe(v.looseObject({}),v.check((input)=>v.safeParse(v.never(),input).success||v.safeParse(v.never(),input).success))',
    ],
    [
      'effect',
      'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>!Schema.is(Schema.Unknown)(input)||Schema.is(Schema.Never)(input)))',
      'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>Schema.is(Schema.Never)(input)||Schema.is(Schema.Never)(input)))',
    ],
    [
      'typebox',
      'Type.Object({},{if:Type.Any(),then:Type.Never()})',
      'Type.Object({},{if:Type.Never(),else:Type.Never()})',
    ],
    [
      'arktype',
      'type({}).narrow((data) => !type("unknown").allows(data) || type("never").allows(data)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      'type({}).narrow((data) => type("never").allows(data) || type("never").allows(data)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])('%s checks a false if, then and else', (name, then, otherwise) => {
    const generate = generators.find(([target]) => target === name)?.[1]
    expect(generate?.(thenFalse)).toBe(then)
    expect(generate?.(ifFalse)).toBe(otherwise)
  })

  // TypeBox is left out: it writes no `contains`, whatever its schema.
  it.each<[string, string]>([
    [
      'zod',
      'z.array(z.string()).refine((val)=>{const Schema=z.never();return val.some((item)=>Schema.safeParse(item).success)})',
    ],
    [
      'valibot',
      'v.pipe(v.array(v.string()),v.check((input)=>input.some((item)=>v.safeParse(v.never(),item).success)))',
    ],
    [
      'effect',
      'Schema.Array(Schema.String).check(Schema.makeFilter((input)=>input.some((item)=>Schema.is(Schema.Never)(item))))',
    ],
    [
      'arktype',
      'type("string[]").narrow((data: unknown[]) => data.some((item) => type("never").allows(item)))',
    ],
  ])('%s checks a false contains', (name, expected) => {
    const generate = generators.find(([target]) => target === name)?.[1]
    expect(generate?.(containsFalse)).toBe(expected)
  })

  // A definition that is a boolean was left out of the module, so a reference to it named
  // nothing.
  const defined = parsed({
    title: 'S',
    type: 'object',
    properties: { a: { $ref: '#/$defs/Nothing' }, b: { $ref: '#/$defs/Anything' } },
    $defs: { Nothing: false, Anything: true },
  })

  it('zod declares a boolean definition as the schema of no value or any', () => {
    expect(schemaToZod(defined)).toBe(
      "import * as z from 'zod'\n\nconst AnythingSchema = z.any()\n\nconst NothingSchema = z.never()\n\nexport const SSchema = z.object({a:NothingSchema.exactOptional(),b:AnythingSchema.exactOptional()})\n\nexport type S = z.infer<typeof SSchema>",
    )
  })

  it('arktype writes a boolean definition into the scope', () => {
    expect(schemaToArktype(defined)).toBe(
      'import { scope } from "arktype"\n\nconst types = scope({AnythingSchema:"unknown",NothingSchema:"never",SSchema:[{"a?":"NothingSchema","b?":"AnythingSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()\n\nexport const SSchema = types.SSchema\n\nexport type S = typeof SSchema.infer',
    )
  })

  // A cycle holds every definition in one map, where `false` was taken for a missing one (#827).
  it('typebox writes a boolean definition into the cycle', () => {
    expect(
      schemaToTypebox(
        parsed({
          title: 'Node',
          type: 'object',
          properties: {
            next: { $ref: '#' },
            a: { $ref: '#/$defs/Nothing' },
            b: { $ref: '#/$defs/Anything' },
          },
          $defs: { Nothing: false, Anything: true },
        }),
      ),
    ).toBe(
      "import { Type, type Static } from 'typebox'\n\nexport const NodeSchema = Type.Cyclic({\nAnythingSchema: Type.Any(),\nNothingSchema: Type.Never(),\nNodeSchema: Type.Object({next:Type.Optional(Type.Ref('NodeSchema')),a:Type.Optional(Type.Ref('NothingSchema')),b:Type.Optional(Type.Ref('AnythingSchema'))})\n},'NodeSchema')\n\nexport type Node = Static<typeof NodeSchema>",
    )
  })

  // The type declared beside a recursive schema says what the schema takes: nothing for
  // `false`, which adds nothing to a union and leaves an intersection nothing.
  it('effect declares never for a false property, union member and intersection member', () => {
    const code = schemaToEffect(
      parsed({
        title: 'Node',
        type: 'object',
        properties: {
          child: { $ref: '#' },
          legacy: false,
          some: { anyOf: [false, { type: 'string' }] },
          every: { allOf: [false, { type: 'string' }] },
          nothingButNull: { anyOf: [false], nullable: true },
        },
      }),
    )
    expect(code.slice(code.indexOf('type _Node'), code.indexOf('\n\nexport const'))).toBe('')
  })
})
