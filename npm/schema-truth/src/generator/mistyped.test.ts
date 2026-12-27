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

// A keyword value of the wrong type, as documents in the wild carry them (Revolut's
// `minimum: "'created_at' - 21 days"`). Read as it was, it threw (`schema.enum.filter is
// not a function`) or was written into the source as code (`.max(ten)`).
const MISTYPED = {
  title: 'Root',
  type: 'object',
  required: { a: 1 },
  properties: {
    a: { type: 'string', format: 5, maxLength: 'ten', minimum: "'created_at' - 21 days" },
    b: { type: 'number', multipleOf: 'x', maximum: 'process.exit(1)' },
    c: { type: 'string', enum: 'a' },
    d: { allOf: { type: 'string' } },
    e: { type: 5 },
    f: { type: 'object', properties: null },
  },
} as unknown as JSONSchema

describe('a keyword value of the wrong type', () => {
  it.each([
    [
      'ajv',
      `import Ajv from 'ajv'

const ajv = new Ajv()

export const schema = {type:'object',properties:{a:{type:'string'},b:{type:'number'},c:{type:'string'},d:{},e:{},f:{type:'object'}}}

export const validate = ajv.compile(schema)`,
    ],
    [
      'arktype',
      `import { type } from "arktype"

export const RootSchema = type({"a?":"string","b?":"number","c?":"string","d?":"unknown","e?":"unknown","f?":type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Root = typeof RootSchema.infer`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

export const RootSchema = Schema.Struct({a:Schema.optionalKey(Schema.String),b:Schema.optionalKey(Schema.Number),c:Schema.optionalKey(Schema.String),d:Schema.optionalKey(Schema.Unknown),e:Schema.optionalKey(Schema.Unknown),f:Schema.optionalKey(Schema.Record(Schema.String,Schema.Unknown))})

export type Root = typeof RootSchema.Type`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

export const RootSchema = Type.Object({a:Type.Optional(Type.String()),b:Type.Optional(Type.Number()),c:Type.Optional(Type.String()),d:Type.Optional(Type.Any()),e:Type.Optional(Type.Any()),f:Type.Optional(Type.Object({}))})

export type Root = Static<typeof RootSchema>`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

export const RootSchema = v.object({a:v.exactOptional(v.string()),b:v.exactOptional(v.number()),c:v.exactOptional(v.string()),d:v.exactOptional(v.any()),e:v.exactOptional(v.any()),f:v.exactOptional(v.object({}))})

export type Root = v.InferOutput<typeof RootSchema>`,
    ],
    [
      'yup',
      `import * as yup from 'yup'

export const Root = yup.object({a:yup.string(),b:yup.number(),c:yup.string(),d:yup.mixed(),e:yup.mixed(),f:yup.object({})})

export type Root = yup.InferType<typeof Root>`,
    ],
    [
      'zod',
      `import * as z from 'zod'

export const RootSchema = z.object({a:z.string().exactOptional(),b:z.number().exactOptional(),c:z.string().exactOptional(),d:z.any().exactOptional(),e:z.any().exactOptional(),f:z.object({}).exactOptional()})

export type Root = z.infer<typeof RootSchema>`,
    ],
  ] as const)('is left out by %s', (lib, expected) => {
    expect(GENERATORS[lib](MISTYPED)).toBe(expected)
  })
})
