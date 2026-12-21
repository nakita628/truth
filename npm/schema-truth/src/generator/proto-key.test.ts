import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaToAjv } from './ajv/index.js'
import { schemaToArktype } from './arktype/index.js'
import { schemaToEffect } from './effect/index.js'
import { schemaToTypebox } from './typebox/index.js'
import { schemaToValibot } from './valibot/index.js'
import { schemaToYup } from './yup/index.js'
import { schemaToZod } from './zod/index.js'

const GENERATORS = {
  ajv: schemaToAjv,
  arktype: schemaToArktype,
  effect: schemaToEffect,
  typebox: schemaToTypebox,
  valibot: schemaToValibot,
  yup: schemaToYup,
  zod: schemaToZod,
}

/** A JSON document, parsed: `__proto__` is an own key wherever it is written. */
function parsed(text: string): JSONSchema {
  const value: JSONSchema = JSON.parse(text)
  return value
}

// A plain `__proto__:` key (quoted or not) in an object literal sets its prototype; only a
// computed key makes it an own property (#161).
describe('a __proto__ key is written as a computed key (#161)', () => {
  const property = parsed(
    '{"title":"P","type":"object","properties":{"__proto__":{"type":"string"}},"required":["__proto__"]}',
  )

  it.each([
    [
      'ajv',
      `import Ajv from 'ajv'

const ajv = new Ajv()

export const schema = {type:'object',properties:{["__proto__"]:{type:'string'}},required:["__proto__"]}

export const validate = ajv.compile(schema)`,
    ],
    [
      'arktype',
      `import { type } from "arktype"

export const P = type({["__proto__"]:"string"}).narrow((data) => globalThis.Object.hasOwn(data,"__proto__")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type P = typeof P.infer`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

export const P = Schema.Struct({["__proto__"]:Schema.String})

export type P = typeof P.Type`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

export const P = Type.Object({["__proto__"]:Type.String()})

export type P = Static<typeof P>`,
    ],
    [
      'yup',
      `import * as yup from 'yup'

export const P = yup.object({["__proto__"]:yup.string().required()})

export type P = yup.InferType<typeof P>`,
    ],
    [
      'zod',
      `import * as z from 'zod'

export const P = z.object({["__proto__"]:z.string()})

export type P = z.infer<typeof P>`,
    ],
  ] as const)('%s: a property named __proto__', (lib, expected) => {
    expect(GENERATORS[lib](property)).toBe(expected)
  })

  it('valibot: leaves a property named __proto__ out, since v.object would set the prototype', () => {
    const code = schemaToValibot(property)
    expect(code).toBe(`import * as v from 'valibot'

export const P = v.object({})

export type POutput = v.InferOutput<typeof P>`)
  })

  it.each([
    [
      'zod',
      '{"enum":[{"__proto__":1},"a"]}',
      `import * as z from 'zod'

export const Schema = z.union([z.strictObject({["__proto__"]:z.literal(1)}),z.literal('a')])

export type Schema = z.infer<typeof Schema>`,
    ],
    [
      'zod',
      '{"oneOf":[{"$ref":"#/$defs/A"}],"discriminator":{"propertyName":"__proto__"},"$defs":{"A":{"type":"object"}}}',
      `import * as z from 'zod'

type _Schema = (_A)

type _A = { [key: string]: unknown }

const A: z.ZodType<_A> = z.object({})

export const Schema: z.ZodType<_Schema> = z.xor([z.intersection(z.lazy(() => A),z.object({["__proto__"]:z.literal("A")}))])

export type Schema = z.infer<typeof Schema>`,
    ],
  ] as const)('%s: %s', (_, text, whole) => {
    expect(schemaToZod(parsed(text))).toBe(whole)
  })

  const defaulted = parsed(
    '{"title":"P","type":"object","additionalProperties":true,"default":{"__proto__":{"x":1}}}',
  )

  it.each([
    [
      'effect',
      `import { Effect, Schema } from "effect"

export const P = Schema.Record(Schema.String,Schema.Unknown).pipe(Schema.withDecodingDefault(Effect.succeed({["__proto__"]:{"x":1}})))

export type P = typeof P.Type`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

export const P = Type.Optional(Type.Any({default:{["__proto__"]:{"x":1}}}))

export type P = Static<typeof P>`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

export const P = v.optional(v.looseObject({}),{["__proto__"]:{"x":1}})

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'zod',
      `import * as z from 'zod'

export const P = z.looseObject({}).default({["__proto__"]:{"x":1}})

export type P = z.infer<typeof P>`,
    ],
  ] as const)('%s: an object default holding __proto__', (lib, expected) => {
    const code = GENERATORS[lib](defaulted)
    expect(code).toBe(expected)
  })

  it('typebox: dependentRequired and patternProperties keys', () => {
    const code = schemaToTypebox(
      parsed(
        '{"title":"P","type":"object","dependentRequired":{"__proto__":["a"]},"patternProperties":{"__proto__":{"type":"string"}}}',
      ),
    )
    expect(code).toBe(`import { Type, type Static } from 'typebox'

export const P = Type.Object({},{patternProperties:{["__proto__"]:Type.String()},dependentRequired:{["__proto__"]:["a"]}})

export type P = Static<typeof P>`)
  })
})

// A generator looks a value the document writes up in a table of its own: the formats it has a
// check for, the ranges of the fixed-width numbers, the names `\p{...}` may hold. One named like
// a member every object inherits is in none of them, and reads as any other unknown value.
describe('a value named like an inherited member is in no table', () => {
  it.each([
    [
      'ajv',
      '{"title":"P","type":"string","format":"constructor"}',
      `import Ajv from 'ajv'

const ajv = new Ajv()

export const schema = {type:'string'}

export const validate = ajv.compile(schema)`,
    ],
    [
      'arktype',
      '{"title":"P","type":"string","format":"constructor"}',
      `import { type } from "arktype"

export const P = type("string")

export type P = typeof P.infer`,
    ],
    [
      'effect',
      '{"title":"P","type":"string","format":"constructor"}',
      `import { Schema } from "effect"

export const P = Schema.String

export type P = typeof P.Type`,
    ],
    [
      'typebox',
      '{"title":"P","type":"string","format":"constructor"}',
      `import { Type, type Static } from 'typebox'

export const P = Type.String()

export type P = Static<typeof P>`,
    ],
    [
      'valibot',
      '{"title":"P","type":"string","format":"constructor"}',
      `import * as v from 'valibot'

export const P = v.string()

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'yup',
      '{"title":"P","type":"string","format":"constructor"}',
      `import * as yup from 'yup'

export const P = yup.string()

export type P = yup.InferType<typeof P>`,
    ],
    [
      'zod',
      '{"title":"P","type":"string","format":"constructor"}',
      `import * as z from 'zod'

export const P = z.string()

export type P = z.infer<typeof P>`,
    ],
    [
      'effect',
      '{"title":"P","type":"string","format":"__proto__"}',
      `import { Schema } from "effect"

export const P = Schema.String

export type P = typeof P.Type`,
    ],
    [
      'typebox',
      '{"title":"P","type":"string","format":"__proto__"}',
      `import { Type, type Static } from 'typebox'

export const P = Type.String()

export type P = Static<typeof P>`,
    ],
    [
      'valibot',
      '{"title":"P","type":"string","format":"__proto__"}',
      `import * as v from 'valibot'

export const P = v.string()

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'zod',
      '{"title":"P","type":"string","format":"__proto__"}',
      `import * as z from 'zod'

export const P = z.string()

export type P = z.infer<typeof P>`,
    ],
    [
      'arktype',
      '{"title":"P","type":"integer","format":"constructor"}',
      `import { type } from "arktype"

export const P = type("number.integer")

export type P = typeof P.infer`,
    ],
    [
      'effect',
      '{"title":"P","type":"integer","format":"constructor"}',
      `import { Schema } from "effect"

export const P = Schema.Number.check(Schema.isInt())

export type P = typeof P.Type`,
    ],
    [
      'valibot',
      '{"title":"P","type":"integer","format":"constructor"}',
      `import * as v from 'valibot'

export const P = v.pipe(v.number(),v.integer())

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'arktype',
      '{"title":"P","type":"string","pattern":"^\\\\p{constructor}+$"}',
      `import { type } from "arktype"

export const P = type("string").and(/^\\p{constructor}+$/u)

export type P = typeof P.infer`,
    ],
    [
      'effect',
      '{"title":"P","type":"string","pattern":"^\\\\p{constructor}+$"}',
      `import { Schema } from "effect"

export const P = Schema.String.check(Schema.isPattern(/^\\p{constructor}+$/u))

export type P = typeof P.Type`,
    ],
    [
      'typebox',
      '{"title":"P","type":"string","pattern":"^\\\\p{constructor}+$"}',
      `import { Type, type Static } from 'typebox'

export const P = Type.String({pattern:"^\\\\p{constructor}+$"})

export type P = Static<typeof P>`,
    ],
    [
      'valibot',
      '{"title":"P","type":"string","pattern":"^\\\\p{constructor}+$"}',
      `import * as v from 'valibot'

export const P = v.pipe(v.string(),v.regex(/^\\p{constructor}+$/u))

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'zod',
      '{"title":"P","type":"string","pattern":"^\\\\p{constructor}+$"}',
      `import * as z from 'zod'

export const P = z.string().regex(/^\\p{constructor}+$/u)

export type P = z.infer<typeof P>`,
    ],
    [
      'zod',
      '{"title":"P","type":"string","format":"email","x-emailPattern":"constructor"}',
      `import * as z from 'zod'

export const P = z.email()

export type P = z.infer<typeof P>`,
    ],
  ] as const)('%s: %s', (lib, text, expected) => {
    expect(GENERATORS[lib](parsed(text))).toBe(expected)
  })
})

// `$defs` is read by the name a `$ref` or a `title` spells. Read as `definitions[name]`, a name
// every object inherits answered with that member: a reference to `#/$defs/constructor` declared
// a schema nobody wrote, and a document titled `__proto__` lost its own schema to it.
describe('a name every object inherits names no definition', () => {
  it.each([
    [
      'arktype',
      '{"title":"P","$ref":"#/$defs/A","$defs":{"A":{"type":"object","properties":{"x":{"$ref":"#/$defs/constructor"}}}}}',
      `import { scope } from "arktype"

const types = scope({A:[{"x?":"Constructor"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],P:"A"}).export()

export const P = types.P

export type P = typeof P.infer`,
    ],
    [
      'arktype',
      '{"title":"__proto__","type":"object","properties":{"a":{"$ref":"#/$defs/A"}},"$defs":{"A":{"type":"number"}}}',
      `import { scope } from "arktype"

const types = scope({A:"number",__proto__:[{"a?":"A"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()

export const __proto__ = types.__proto__

export type __proto__ = typeof __proto__.infer`,
    ],
    [
      'effect',
      '{"title":"P","$ref":"#/$defs/A","$defs":{"A":{"type":"object","properties":{"x":{"$ref":"#/$defs/constructor"}}}}}',
      `import { Schema } from "effect"

type _P = _A

type _A = {readonly x?: _Constructor}

const A: Schema.Schema<_A> = Schema.Struct({x:Schema.optionalKey(Schema.suspend(() => Constructor))})

export const P: Schema.Schema<_P> = Schema.suspend(() => A)

export type P = typeof P.Type`,
    ],
    [
      'effect',
      '{"title":"__proto__","type":"object","properties":{"a":{"$ref":"#/$defs/A"}},"$defs":{"A":{"type":"number"}}}',
      `import { Schema } from "effect"

type ___proto__ = {readonly a?: _A}

type _A = number

const A: Schema.Schema<_A> = Schema.Number

export const __proto__: Schema.Schema<___proto__> = Schema.Struct({a:Schema.optionalKey(Schema.suspend(() => A))})

export type __proto__ = typeof __proto__.Type`,
    ],
    [
      'typebox',
      '{"title":"P","$ref":"#/$defs/A","$defs":{"A":{"type":"object","properties":{"x":{"$ref":"#/$defs/constructor"}}}}}',
      `import { Type, type Static } from 'typebox'

const A = Type.Object({x:Type.Optional(Constructor)})

export const P = A

export type P = Static<typeof P>`,
    ],
    [
      'typebox',
      '{"title":"__proto__","type":"object","properties":{"a":{"$ref":"#/$defs/A"}},"$defs":{"A":{"type":"number"}}}',
      `import { Type, type Static } from 'typebox'

const A = Type.Number()

export const __proto__ = Type.Object({a:Type.Optional(A)})

export type __proto__ = Static<typeof __proto__>`,
    ],
    [
      'valibot',
      '{"title":"P","$ref":"#/$defs/A","$defs":{"A":{"type":"object","properties":{"x":{"$ref":"#/$defs/constructor"}}}}}',
      `import * as v from 'valibot'

type _P = _A

type _A = {x?: _Constructor}

const A: v.GenericSchema<unknown, _A> = v.object({x:v.exactOptional(v.lazy(() => Constructor))})

export const P: v.GenericSchema<unknown, _P> = v.lazy(() => A)

export type POutput = v.InferOutput<typeof P>`,
    ],
    [
      'valibot',
      '{"title":"__proto__","type":"object","properties":{"a":{"$ref":"#/$defs/A"}},"$defs":{"A":{"type":"number"}}}',
      `import * as v from 'valibot'

type ___proto__ = {a?: _A}

type _A = number

const A: v.GenericSchema<unknown, _A> = v.number()

export const __proto__: v.GenericSchema<unknown, ___proto__> = v.object({a:v.exactOptional(v.lazy(() => A))})

export type __proto__Output = v.InferOutput<typeof __proto__>`,
    ],
    [
      'zod',
      '{"title":"P","$ref":"#/$defs/A","$defs":{"A":{"type":"object","properties":{"x":{"$ref":"#/$defs/constructor"}}}}}',
      `import * as z from 'zod'

type _P = _A

type _A = {x?: _Constructor}

const A: z.ZodType<_A> = z.object({x:z.lazy(() => Constructor).exactOptional()})

export const P: z.ZodType<_P> = z.lazy(() => A)

export type P = z.infer<typeof P>`,
    ],
    [
      'zod',
      '{"title":"__proto__","type":"object","properties":{"a":{"$ref":"#/$defs/A"}},"$defs":{"A":{"type":"number"}}}',
      `import * as z from 'zod'

type ___proto__ = {a?: _A}

type _A = number

const A: z.ZodType<_A> = z.number()

export const __proto__: z.ZodType<___proto__> = z.object({a:z.lazy(() => A).exactOptional()})

export type __proto__ = z.infer<typeof __proto__>`,
    ],
  ] as const)('%s: %s', (lib, text, expected) => {
    expect(GENERATORS[lib](parsed(text))).toBe(expected)
  })
})
