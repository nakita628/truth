import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaToArktype } from './arktype/index.js'
import { schemaToEffect } from './effect/index.js'
import { schemaToTypebox } from './typebox/index.js'
import { schemaToValibot } from './valibot/index.js'
import { schemaToZod } from './zod/index.js'

const GENERATORS = {
  arktype: schemaToArktype,
  effect: schemaToEffect,
  typebox: schemaToTypebox,
  valibot: schemaToValibot,
  zod: schemaToZod,
}

// A JSON Pointer in a `$ref` is percent-encoded (RFC 6901 §6): `#/$defs/My%20Pet` names the
// definition `My Pet`. Read without decoding, it named `My20Pet`, which nothing declares.
describe('a percent-encoded $ref names the definition it spells', () => {
  const document: JSONSchema = {
    title: 'Owner',
    type: 'object',
    properties: { pet: { $ref: '#/$defs/My%20Pet' } },
    required: ['pet'],
    $defs: { 'My Pet': { type: 'string' } },
  }

  it.each([
    [
      'arktype',
      `import { scope } from "arktype"

const types = scope({MyPetSchema:"string",OwnerSchema:{pet:"MyPetSchema"}}).export()

export const OwnerSchema = types.OwnerSchema`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

const MyPetSchema = Schema.String

export const OwnerSchema = Schema.Struct({pet:MyPetSchema})`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

const MyPetSchema = Type.String()

export const OwnerSchema = Type.Object({pet:MyPetSchema})`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

const MyPetSchema = v.string()

export const OwnerSchema = v.object({pet:MyPetSchema})`,
    ],
    [
      'zod',
      `import * as z from 'zod'

const MyPetSchema = z.string()

export const OwnerSchema = z.object({pet:MyPetSchema})`,
    ],
  ] as const)('%s', (library, expected) => {
    expect(GENERATORS[library](document, { exportType: false })).toBe(expected)
  })

  // The cycle is found through the same name, so the definitions are declared by name.
  it('typebox declares a cycle through one as a cycle', () => {
    expect(
      schemaToTypebox(
        {
          title: 'Owner',
          type: 'object',
          properties: { pet: { $ref: '#/$defs/My%20Pet' } },
          $defs: {
            'My Pet': { type: 'object', properties: { friend: { $ref: '#/$defs/My%20Pet' } } },
          },
        },
        { exportType: false },
      ),
    ).toBe(`import { Type, type Static } from 'typebox'

export const OwnerSchema = Type.Cyclic({
MyPetSchema: Type.Object({friend:Type.Optional(Type.Ref('MyPetSchema'))}),
OwnerSchema: Type.Object({pet:Type.Optional(Type.Ref('MyPetSchema'))})
},'OwnerSchema')`)
  })
})

// `100%` is no percent-encoding. The name is read as it is written, and nothing throws where
// a reader decodes it: the component an OpenAPI `$ref` names did (`URIError: URI malformed`).
describe('a $ref whose encoding is malformed names what it spells', () => {
  it.each([
    [
      'arktype',
      `import { scope } from "arktype"

const types = scope({_100Schema:"string",OwnerSchema:{pet:"_100Schema"}}).export()

export const OwnerSchema = types.OwnerSchema`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

const _100Schema = Schema.String

export const OwnerSchema = Schema.Struct({pet:_100Schema})`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

const _100Schema = Type.String()

export const OwnerSchema = Type.Object({pet:_100Schema})`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

const _100Schema = v.string()

export const OwnerSchema = v.object({pet:_100Schema})`,
    ],
    [
      'zod',
      `import * as z from 'zod'

const _100Schema = z.string()

export const OwnerSchema = z.object({pet:_100Schema})`,
    ],
  ] as const)('%s', (library, expected) => {
    expect(
      GENERATORS[library](
        {
          title: 'Owner',
          type: 'object',
          properties: { pet: { $ref: '#/$defs/100%' } },
          required: ['pet'],
          $defs: { '100%': { type: 'string' } },
        },
        { exportType: false },
      ),
    ).toBe(expected)
  })

  // The component an OpenAPI `$ref` names is read decoded: this one threw.
  it.each([
    [
      'arktype',
      'import { type } from "arktype"\n\nexport const OwnerSchema = type(_100Schema).array()',
    ],
    [
      'effect',
      'import { Schema } from "effect"\n\nexport const OwnerSchema = Schema.Array(_100Schema)',
    ],
    [
      'typebox',
      "import { Type, type Static } from 'typebox'\n\nexport const OwnerSchema = Type.Array(_100Schema)",
    ],
    ['valibot', "import * as v from 'valibot'\n\nexport const OwnerSchema = v.array(_100Schema)"],
    ['zod', "import * as z from 'zod'\n\nexport const OwnerSchema = z.array(_100Schema)"],
  ] as const)('%s generates a component it names', (library, expected) => {
    expect(
      GENERATORS[library](
        { title: 'Owner', type: 'array', items: { $ref: '#/components/schemas/100%' } },
        { exportType: false, openapi: true },
      ),
    ).toBe(expected)
  })
})
