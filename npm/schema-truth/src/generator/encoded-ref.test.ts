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

const types = scope({MyPet:"string",Owner:{pet:"MyPet"}}).export()

export const Owner = types.Owner`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

type _Owner = {readonly pet: _MyPet}

type _MyPet = string

const MyPet: Schema.Schema<_MyPet> = Schema.String

export const Owner: Schema.Schema<_Owner> = Schema.Struct({pet:Schema.suspend(() => MyPet)})`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

const MyPet = Type.String()

export const Owner = Type.Object({pet:MyPet})`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

type _Owner = {pet: _MyPet}

type _MyPet = string

const MyPet: v.GenericSchema<unknown, _MyPet> = v.string()

export const Owner: v.GenericSchema<unknown, _Owner> = v.object({pet:v.lazy(() => MyPet)})`,
    ],
    [
      'zod',
      `import * as z from 'zod'

type _Owner = {pet: _MyPet}

type _MyPet = string

const MyPet: z.ZodType<_MyPet> = z.string()

export const Owner: z.ZodType<_Owner> = z.object({pet:z.lazy(() => MyPet)})`,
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

export const Owner = Type.Cyclic({
MyPet: Type.Object({friend:Type.Optional(Type.Ref('MyPet'))}),
Owner: Type.Object({pet:Type.Optional(Type.Ref('MyPet'))})
},'Owner')`)
  })
})

// `100%` is no percent-encoding. The name is read as it is written, and nothing throws where
// a reader decodes it: the component an OpenAPI `$ref` names did (`URIError: URI malformed`).
describe('a $ref whose encoding is malformed names what it spells', () => {
  it.each([
    [
      'arktype',
      `import { scope } from "arktype"

const types = scope({_100:"string",Owner:{pet:"_100"}}).export()

export const Owner = types.Owner`,
    ],
    [
      'effect',
      `import { Schema } from "effect"

type _Owner = {readonly pet: __100}

type __100 = string

const _100: Schema.Schema<__100> = Schema.String

export const Owner: Schema.Schema<_Owner> = Schema.Struct({pet:Schema.suspend(() => _100)})`,
    ],
    [
      'typebox',
      `import { Type, type Static } from 'typebox'

const _100 = Type.String()

export const Owner = Type.Object({pet:_100})`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

type _Owner = {pet: __100}

type __100 = string

const _100: v.GenericSchema<unknown, __100> = v.string()

export const Owner: v.GenericSchema<unknown, _Owner> = v.object({pet:v.lazy(() => _100)})`,
    ],
    [
      'zod',
      `import * as z from 'zod'

type _Owner = {pet: __100}

type __100 = string

const _100: z.ZodType<__100> = z.string()

export const Owner: z.ZodType<_Owner> = z.object({pet:z.lazy(() => _100)})`,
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
    ['arktype', 'import { type } from "arktype"\n\nexport const Owner = type(_100Schema).array()'],
    [
      'effect',
      'import { Schema } from "effect"\n\nexport const Owner = Schema.Array(Schema.suspend(() => _100Schema))',
    ],
    [
      'typebox',
      "import { Type, type Static } from 'typebox'\n\nexport const Owner = Type.Array(_100Schema)",
    ],
    [
      'valibot',
      "import * as v from 'valibot'\n\nexport const Owner = v.array(v.lazy(() => _100Schema))",
    ],
    ['zod', "import * as z from 'zod'\n\nexport const Owner = z.array(z.lazy(() => _100Schema))"],
  ] as const)('%s generates a component it names', (library, expected) => {
    expect(
      GENERATORS[library](
        { title: 'Owner', type: 'array', items: { $ref: '#/components/schemas/100%' } },
        { exportType: false, openapi: true },
      ),
    ).toBe(expected)
  })
})
