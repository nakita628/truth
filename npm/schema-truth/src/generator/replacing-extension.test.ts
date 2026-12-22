import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaToArktype } from './arktype/index.js'
import { schemaToEffect } from './effect/index.js'
import { schemaToTypebox } from './typebox/index.js'
import { schemaToValibot } from './valibot/index.js'
import { schemaToZod } from './zod/index.js'

// Every target has a code extension that replaces the node it sits on, named after the
// library's own concept: `x-codec` where the library has a codec (Zod, Effect, TypeBox),
// `x-transform` for Valibot and `x-morph` for ArkType, which have none (#610).
describe('a code extension replaces the node in every target (#610)', () => {
  const todo = (key: string, codec: string): JSONSchema => ({
    title: 'Todo',
    type: 'object',
    required: ['createdAt'],
    properties: { createdAt: { type: 'string', [key]: codec } },
  })
  const root = (key: string, codec: string): JSONSchema => ({
    title: 'T',
    type: 'object',
    properties: { a: { type: 'string' } },
    [key]: codec,
  })

  it.each<
    [
      string,
      string,
      (schema: JSONSchema, options?: object) => string,
      string,
      string,
      string,
      string,
    ]
  >([
    [
      'zod',
      'x-codec',
      schemaToZod,
      'z.date().transform((date) => date.toISOString())',
      "// @generated-with-unsafe-code-extensions\n\nimport * as z from 'zod'\n\nexport const TodoSchema = z.object({createdAt:z.date().transform((date) => date.toISOString())})",
      "import * as z from 'zod'\n\nexport const TodoSchema = z.object({createdAt:z.string()})",
      "// @generated-with-unsafe-code-extensions\n\nimport * as z from 'zod'\n\nexport const TSchema = z.date().transform((date) => date.toISOString())",
    ],
    [
      'valibot',
      'x-transform',
      schemaToValibot,
      'v.pipe(v.date(), v.transform((date) => date.toISOString()))',
      "// @generated-with-unsafe-code-extensions\n\nimport * as v from 'valibot'\n\nexport const TodoSchema = v.object({createdAt:v.pipe(v.date(), v.transform((date) => date.toISOString()))})",
      "import * as v from 'valibot'\n\nexport const TodoSchema = v.object({createdAt:v.string()})",
      "// @generated-with-unsafe-code-extensions\n\nimport * as v from 'valibot'\n\nexport const TSchema = v.pipe(v.date(), v.transform((date) => date.toISOString()))",
    ],
    [
      'effect',
      'x-codec',
      schemaToEffect,
      'Schema.Date.pipe(Schema.decodeTo(Schema.String, { decode: SchemaGetter.transform((date) => date.toISOString()), encode: SchemaGetter.transform((text) => new Date(text)) }))',
      '// @generated-with-unsafe-code-extensions\n\nimport { Schema, SchemaGetter } from "effect"\n\nexport const TodoSchema = Schema.Struct({createdAt:Schema.Date.pipe(Schema.decodeTo(Schema.String, { decode: SchemaGetter.transform((date) => date.toISOString()), encode: SchemaGetter.transform((text) => new Date(text)) }))})',
      'import { Schema } from "effect"\n\nexport const TodoSchema = Schema.Struct({createdAt:Schema.String})',
      '// @generated-with-unsafe-code-extensions\n\nimport { Schema, SchemaGetter } from "effect"\n\nexport const TSchema = Schema.Date.pipe(Schema.decodeTo(Schema.String, { decode: SchemaGetter.transform((date) => date.toISOString()), encode: SchemaGetter.transform((text) => new Date(text)) }))',
    ],
    [
      'arktype',
      'x-morph',
      schemaToArktype,
      'type("Date").pipe((date) => date.toISOString())',
      '// @generated-with-unsafe-code-extensions\n\nimport { type } from "arktype"\n\nexport const TodoSchema = type({createdAt:type("Date").pipe((date) => date.toISOString())})',
      'import { type } from "arktype"\n\nexport const TodoSchema = type({createdAt:"string"})',
      '// @generated-with-unsafe-code-extensions\n\nimport { type } from "arktype"\n\nexport const TSchema = type("Date").pipe((date) => date.toISOString())',
    ],
    [
      'typebox',
      'x-codec',
      schemaToTypebox,
      'Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())',
      "// @generated-with-unsafe-code-extensions\n\nimport { Codec, Type, type Static } from 'typebox'\n\nexport const TodoSchema = Type.Object({createdAt:Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())})",
      "import { Type, type Static } from 'typebox'\n\nexport const TodoSchema = Type.Object({createdAt:Type.String()})",
      "// @generated-with-unsafe-code-extensions\n\nimport { Codec, Type, type Static } from 'typebox'\n\nexport const TSchema = Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())",
    ],
  ])('%s: %s', (_, key, generate, codec, on, off, onRoot) => {
    const optedIn = { exportType: false, unsafeCodeExtensions: true }
    // On a property, with the marker above the file.
    expect(generate(todo(key, codec), optedIn)).toBe(on)
    // Without the opt-in the node is emitted from its JSON Schema.
    expect(generate(todo(key, codec), { exportType: false })).toBe(off)
    // On any node: an object is replaced as a string is.
    expect(generate(root(key, codec), optedIn)).toBe(onRoot)
  })

  // The appended forms keep their meaning: a `v.transform(...)` action goes on the node's
  // pipe, and an ArkType chain fragment (it starts with a dot) goes on the node.
  it('valibot: a bare v.transform action is appended, not a replacement', () => {
    expect(
      schemaToValibot(
        { title: 'T', type: 'string', 'x-transform': 'v.transform((input) => input.trim())' },
        { exportType: false, unsafeCodeExtensions: true },
      ),
    ).toBe(
      "// @generated-with-unsafe-code-extensions\n\nimport * as v from 'valibot'\n\nexport const TSchema = v.pipe(v.string(),v.transform((input) => input.trim()))",
    )
  })

  it('arktype: a chain fragment is appended, not a replacement', () => {
    expect(
      schemaToArktype(
        { title: 'T', type: 'string', 'x-morph': '.pipe((data) => data.trim())' },
        { exportType: false, unsafeCodeExtensions: true },
      ),
    ).toBe(
      '// @generated-with-unsafe-code-extensions\n\nimport { type } from "arktype"\n\nexport const TSchema = type("string").pipe((data) => data.trim())',
    )
  })

  it.each<[string, (schema: JSONSchema, options?: object) => string, string]>([
    [
      'valibot',
      schemaToValibot,
      "// @generated-with-unsafe-code-extensions\n\nimport * as v from 'valibot'\n\nexport const TSchema = v.string()",
    ],
    [
      'arktype',
      schemaToArktype,
      '// @generated-with-unsafe-code-extensions\n\nimport { type } from "arktype"\n\nexport const TSchema = type("string")',
    ],
    // The marker says the document holds a code extension; the node is not replaced.
  ])('%s does not read x-codec, a concept the library does not have', (_, generate, expected) => {
    expect(
      generate(
        { title: 'T', type: 'string', 'x-codec': 'anything()' },
        { exportType: false, unsafeCodeExtensions: true },
      ),
    ).toBe(expected)
  })
})
