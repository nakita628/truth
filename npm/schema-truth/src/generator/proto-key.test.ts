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
