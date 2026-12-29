import { describe, expect, it } from 'vite-plus/test'

import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { schemaToArktype } from './index.js'

// A `not` that is only a `$ref` was left out, so what the definition takes was accepted (#725).
describe('a not that is only a $ref (#725)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      {
        title: 'Name',
        type: 'string',
        not: { $ref: '#/$defs/Reserved' },
        $defs: { Reserved: { const: 'root' } },
      },
      `import { scope } from "arktype"

const $ = scope({ReservedSchema:"'root'",NameSchema:["string",":",(data: unknown): boolean => !$.type("ReservedSchema").allows(data)]})

const types = $.export()

export const NameSchema = types.NameSchema`,
    ],
    // The root names itself, so it is in the scope too.
    [
      { title: 'Node', type: 'object', properties: { leaf: { not: { $ref: '#' } } } },
      `import { scope, type } from "arktype"

const $ = scope({NodeSchema:[{"leaf?":type("unknown").narrow((data: unknown): boolean => !$.type("NodeSchema").allows(data))},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]})

const types = $.export()

export const NodeSchema = types.NodeSchema`,
    ],
  ])('schemaToArktype(%o)', (schema, expected) => {
    expect(schemaToArktype(schema, { exportType: false })).toBe(expected)
  })
})

describe('schemaToArktype', () => {
  it('should drop a scalar default on an array schema', () => {
    const result = schemaToArktype(
      {
        title: 'Criteria',
        type: 'array',
        items: { type: 'string' },
        default: 'eval',
      },
      { exportType: false },
    )
    const expected = `import { type } from "arktype"

export const CriteriaSchema = type("string[]")`
    expect(result).toBe(expected)
  })

  it('should generate simple schema without definitions', () => {
    const result = schemaToArktype({
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    })
    const expected = `import { type } from "arktype"

export const Schema = type({name:"string","age?":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Schema = typeof Schema.infer`
    expect(result).toBe(expected)
  })

  it('emits standalone cross-schema $refs as value references, not scope-DSL strings', () => {
    // Without definitions the output is a bare `const`, so refs to sibling components must be
    // value references (`PetSchema`) that resolve against imports — quoted DSL strings would only
    // resolve inside scope({...}) and throw 'PetSchema is unresolvable' at runtime.
    const result = schemaToArktype(
      {
        title: 'Owner',
        type: 'object',
        required: ['pet'],
        properties: {
          pet: { $ref: '#/components/schemas/Pet' },
          tags: { type: 'array', items: { $ref: '#/components/schemas/Tag' } },
        },
      },
      { openapi: true },
    )
    const expected = `import { type } from "arktype"

export const OwnerSchema = type({pet:PetSchema,"tags?":type(TagSchema).array()})

export type Owner = typeof OwnerSchema.infer`
    expect(result).toBe(expected)
  })

  it('should generate schema with title', () => {
    const result = schemaToArktype({
      title: 'User',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import { type } from "arktype"

export const UserSchema = type({"name?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type User = typeof UserSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with enum', () => {
    const result = schemaToArktype({
      title: 'Enum',
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive'],
        },
      },
    })
    const expected = `import { type } from "arktype"

export const EnumSchema = type({"status?":"'active' | 'inactive'"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Enum = typeof EnumSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with const', () => {
    const result = schemaToArktype({
      title: 'Const',
      type: 'object',
      properties: {
        type: {
          const: 'user',
        },
      },
    })
    const expected = `import { type } from "arktype"

export const ConstSchema = type({"type?":"'user'"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Const = typeof ConstSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with required properties', () => {
    const result = schemaToArktype({
      title: 'Required',
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name', 'age'],
    })
    const expected = `import { type } from "arktype"

export const RequiredSchema = type({name:"string",age:"number"})

export type RequiredType = typeof RequiredSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with integer type', () => {
    const result = schemaToArktype({
      title: 'Int',
      type: 'object',
      properties: {
        count: { type: 'integer' },
        score: { type: 'integer', minimum: 0, maximum: 100 },
      },
      required: ['count', 'score'],
    })
    const expected = `import { type } from "arktype"

export const IntSchema = type({count:"number.integer",score:"number.integer >= 0 & number.integer <= 100"})

export type Int = typeof IntSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with array', () => {
    const result = schemaToArktype({
      title: 'Array',
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    })
    const expected = `import { type } from "arktype"

export const ArraySchema = type({"items?":"string[]"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type ArrayType = typeof ArraySchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with oneOf', () => {
    const result = schemaToArktype({
      title: 'Union',
      type: 'object',
      properties: {
        value: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { type } from "arktype"

export const UnionSchema = type({"value?":"string | number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Union = typeof UnionSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with nullable', () => {
    const result = schemaToArktype({
      title: 'Nullable',
      type: 'object',
      properties: {
        name: { type: 'string', nullable: true },
      },
    })
    const expected = `import { type } from "arktype"

export const NullableSchema = type({"name?":"string | null"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Nullable = typeof NullableSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with definitions using scope', () => {
    const result = schemaToArktype({
      title: 'A',
      type: 'object',
      properties: {
        b: { $ref: '#/definitions/B' },
      },
      definitions: {
        B: {
          type: 'object',
          properties: {
            name: { type: 'string' },
          },
        },
      },
    })
    const expected = `import { scope } from "arktype"

const types = scope({BSchema:[{"name?":"string"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],ASchema:[{"b?":"BSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()

export const ASchema = types.ASchema

export type A = typeof ASchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with additionalProperties', () => {
    const result = schemaToArktype({
      title: 'Additional',
      type: 'object',
      additionalProperties: { type: 'string' },
    })
    const expected = `import { type } from "arktype"

export const AdditionalSchema = type({"[string]":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Additional = typeof AdditionalSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle number with minimum/maximum', () => {
    const result = schemaToArktype({
      title: 'MinMax',
      type: 'object',
      properties: {
        age: {
          type: 'number',
          minimum: 0,
          maximum: 120,
        },
      },
    })
    const expected = `import { type } from "arktype"

export const MinMaxSchema = type({"age?":"number >= 0 & number <= 120"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type MinMax = typeof MinMaxSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle boolean type', () => {
    const result = schemaToArktype({
      title: 'Bool',
      type: 'boolean',
    })
    const expected = `import { type } from "arktype"

export const BoolSchema = type("boolean")

export type Bool = typeof BoolSchema.infer`
    expect(result).toBe(expected)
  })

  it('should omit type export when exportType is false', () => {
    const result = schemaToArktype(
      {
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      { exportType: false },
    )
    const expected = `import { type } from "arktype"

export const Schema = type({"name?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`
    expect(result).toBe(expected)
  })

  it('should handle anyOf combinator', () => {
    const result = schemaToArktype({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { type } from "arktype"

export const AnyOfSchema = type({"value?":"string | number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type AnyOf = typeof AnyOfSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems/maxItems', () => {
    const result = schemaToArktype({
      title: 'Arr',
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
      },
      required: ['tags'],
    })
    const expected = `import { type } from "arktype"

export const ArrSchema = type({tags:type("string[]").and(type("1 <= unknown[] <= 10"))})

export type Arr = typeof ArrSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle array with fixed length', () => {
    const result = schemaToArktype({
      title: 'Fixed',
      type: 'object',
      properties: {
        pair: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      },
      required: ['pair'],
    })
    const expected = `import { type } from "arktype"

export const FixedSchema = type({pair:type("number[]").and(type("unknown[] == 3"))})

export type Fixed = typeof FixedSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems only', () => {
    const result = schemaToArktype({
      title: 'MinOnly',
      type: 'object',
      properties: {
        items: { type: 'array', items: { type: 'string' }, minItems: 1 },
      },
      required: ['items'],
    })
    const expected = `import { type } from "arktype"

export const MinOnlySchema = type({items:type("string[]").and(type("unknown[] >= 1"))})

export type MinOnly = typeof MinOnlySchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle allOf combinator', () => {
    const result = schemaToArktype({
      title: 'AllOf',
      type: 'object',
      properties: {
        value: {
          allOf: [
            { type: 'object', properties: { name: { type: 'string' } } },
            { type: 'object', properties: { age: { type: 'number' } } },
          ],
        },
      },
    })
    const expected = `import { type } from "arktype"

export const AllOfSchema = type({"value?":type(type({"name?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).and(type({"age?":"number"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type AllOf = typeof AllOfSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle date type', () => {
    const result = schemaToArktype({
      title: 'D',
      type: 'date',
    })
    const expected = `import { type } from "arktype"

export const DSchema = type("Date")

export type D = typeof DSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle null type', () => {
    const result = schemaToArktype({
      title: 'N',
      type: 'null',
    })
    const expected = `import { type } from "arktype"

export const NSchema = type("null")

export type N = typeof NSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle object type without properties', () => {
    const result = schemaToArktype({
      title: 'Empty',
      type: 'object',
    })
    const expected = `import { type } from "arktype"

export const EmptySchema = type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Empty = typeof EmptySchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle schema with $defs using scope', () => {
    const result = schemaToArktype({
      title: 'User',
      type: 'object',
      $defs: {
        Address: {
          type: 'object',
          properties: {
            street: { type: 'string' },
          },
        },
      },
      properties: {
        address: { $ref: '#/$defs/Address' },
      },
    })
    const expected = `import { scope } from "arktype"

const types = scope({AddressSchema:[{"street?":"string"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],UserSchema:[{"address?":"AddressSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()

export const UserSchema = types.UserSchema

export type User = typeof UserSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: false', () => {
    const result = schemaToArktype({
      type: 'object',
      properties: { test: { type: 'string' } },
      required: ['test'],
      additionalProperties: false,
    })
    const expected = `import { type } from "arktype"

export const Schema = type({test:"string","+":"reject"})

export type Schema = typeof Schema.infer`
    expect(result).toBe(expected)
  })

  it('should handle string type at root', () => {
    const result = schemaToArktype({
      title: 'Name',
      type: 'string',
    })
    const expected = `import { type } from "arktype"

export const NameSchema = type("string")

export type Name = typeof NameSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true with properties', () => {
    const result = schemaToArktype({
      title: 'Loose',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
      required: ['name'],
      additionalProperties: true,
    })
    const expected = `import { type } from "arktype"

export const LooseSchema = type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Loose = typeof LooseSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle special key escaping in properties', () => {
    const result = schemaToArktype({
      title: 'Special',
      type: 'object',
      properties: {
        'x-value': { type: 'string' },
        normal: { type: 'number' },
      },
      required: ['x-value'],
    })
    const expected = `import { type } from "arktype"

export const SpecialSchema = type({"x-value":"string","normal?":"number"})

export type Special = typeof SpecialSchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle array with maxItems only', () => {
    const result = schemaToArktype({
      title: 'MaxOnly',
      type: 'object',
      properties: {
        items: { type: 'array', items: { type: 'string' }, maxItems: 5 },
      },
      required: ['items'],
    })
    const expected = `import { type } from "arktype"

export const MaxOnlySchema = type({items:type("string[]").and(type("unknown[] <= 5"))})

export type MaxOnly = typeof MaxOnlySchema.infer`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true boolean without properties', () => {
    const result = schemaToArktype({
      title: 'AnyObj',
      type: 'object',
      additionalProperties: true,
    })
    const expected = `import { type } from "arktype"

export const AnyObjSchema = type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type AnyObj = typeof AnyObjSchema.infer`
    expect(result).toBe(expected)
  })

  describe('readonly option', () => {
    // #323: the thunk of a definition that reaches itself overflowed the stack.
    it('leaves a definition that reaches itself out of the readonly thunk', () => {
      const code = schemaToArktype(
        {
          title: 'Tree',
          type: 'object',
          properties: { root: { $ref: '#/$defs/Node' }, label: { $ref: '#/$defs/Label' } },
          $defs: {
            Node: {
              type: 'object',
              properties: { children: { type: 'array', items: { $ref: '#/$defs/Node' } } },
            },
            Label: { type: 'object', properties: { text: { type: 'string' } } },
          },
        },
        { readonly: true, exportType: false },
      )
      expect(code).toBe(`import { scope } from "arktype"

const $ = scope({LabelSchema:[() => $.type([{"text?":"string"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]).readonly(),"|","never"],NodeSchema:[{"children?":"NodeSchema[]"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],TreeSchema:() => $.type([{"root?":"NodeSchema","label?":"LabelSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]).readonly()})

const types = $.export()

export const TreeSchema = types.TreeSchema`)
    })

    it('should generate readonly object schema', () => {
      const result = schemaToArktype(
        {
          title: 'User',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import { type } from "arktype"

export const UserSchema = type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).readonly()`,
      )
    })

    it('should not affect primitive types', () => {
      const result = schemaToArktype(
        { title: 'Name', type: 'string' },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import { type } from "arktype"\n\nexport const NameSchema = type("string")`,
      )
    })
  })

  describe('self-reference and complex schemas', () => {
    it('should handle empty schema', () => {
      const result = schemaToArktype({}, { exportType: false })
      expect(result).toBe(`import { type } from "arktype"\n\nexport const Schema = type("unknown")`)
    })

    it('should handle definitions with scope', () => {
      const result = schemaToArktype(
        {
          title: 'Root',
          type: 'object',
          definitions: {
            Tag: { type: 'string' },
          },
          properties: {
            tag: { $ref: '#/definitions/Tag' },
          },
        },
        { exportType: false },
      )
      const expected = `import { scope } from "arktype"

const types = scope({TagSchema:"string",RootSchema:[{"tag?":"TagSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()

export const RootSchema = types.RootSchema`
      expect(result).toBe(expected)
    })
  })

  describe('x-brand', () => {
    it('should generate branded properties in object', () => {
      const result = schemaToArktype({
        title: 'User',
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', 'x-brand': 'UserId' },
          name: { type: 'string' },
        },
        required: ['id', 'name'],
      })
      const expected = `import { type } from "arktype"

export const UserSchema = type({id:type("string.uuid").brand("UserId"),name:"string"})

export type User = typeof UserSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded number with constraints', () => {
      const result = schemaToArktype({
        title: 'Product',
        type: 'object',
        properties: {
          price: { type: 'number', minimum: 0, 'x-brand': 'Price' },
          quantity: { type: 'integer', minimum: 0, 'x-brand': 'Quantity' },
        },
        required: ['price', 'quantity'],
      })
      const expected = `import { type } from "arktype"

export const ProductSchema = type({price:type("number >= 0").brand("Price"),quantity:type("number.integer >= 0").brand("Quantity")})

export type Product = typeof ProductSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded array', () => {
      const result = schemaToArktype({
        title: 'TagList',
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 10,
        'x-brand': 'Tags',
      })
      const expected = `import { type } from "arktype"

export const TagListSchema = type("string[]").and(type("1 <= unknown[] <= 10")).brand("Tags")

export type TagList = typeof TagListSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded string with email format', () => {
      const result = schemaToArktype({
        title: 'Email',
        type: 'string',
        format: 'email',
        'x-brand': 'Email',
      })
      const expected = `import { type } from "arktype"

export const EmailSchema = type("string.email").brand("Email")

export type Email = typeof EmailSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded nullable string', () => {
      const result = schemaToArktype({
        title: 'NullableId',
        type: 'object',
        properties: {
          id: { type: 'string', nullable: true, 'x-brand': 'NullableId' },
        },
        required: ['id'],
      })
      const expected = `import { type } from "arktype"

export const NullableIdSchema = type({id:type("string | null").brand("NullableId")})

export type NullableId = typeof NullableIdSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded string with constraints', () => {
      const result = schemaToArktype({
        title: 'Username',
        type: 'string',
        minLength: 3,
        maxLength: 20,
        'x-brand': 'Username',
      })
      const expected = `import { type } from "arktype"

export const UsernameSchema = type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 3 || ctx.reject({ code: "minLength", rule: 3, actual: globalThis.String(globalThis.Array.from(data).length) })).narrow((data, ctx) => globalThis.Array.from(data).length <= 20 || ctx.reject({ code: "maxLength", rule: 20, actual: globalThis.String(globalThis.Array.from(data).length) })).brand("Username")

export type Username = typeof UsernameSchema.infer`
      expect(result).toBe(expected)
    })

    it('should generate branded object', () => {
      const result = schemaToArktype({
        title: 'Config',
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
        required: ['name'],
        'x-brand': 'Config',
      })
      const expected = `import { type } from "arktype"

export const ConfigSchema = type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).brand("Config")

export type Config = typeof ConfigSchema.infer`
      expect(result).toBe(expected)
    })

    it('should not add brand when x-brand is absent', () => {
      const result = schemaToArktype({
        title: 'Plain',
        type: 'string',
      })
      const expected = `import { type } from "arktype"

export const PlainSchema = type("string")

export type Plain = typeof PlainSchema.infer`
      expect(result).toBe(expected)
    })
  })
})

describe('#292: an enum member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToArktype(
      { title: 'Query', type: 'object', properties: { level: { enum: ['1', 1, 2] } } },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member',
      'import { type } from "arktype"',
    ])
  })
})

// The second stage of a parameter in a scope wrote the members again, so a transform ran twice.
describe('a transform beside a check on the value read (#724)', () => {
  it('runs once', () => {
    expect(
      schemaToArktype(
        {
          title: 'Query',
          type: 'object',
          properties: {
            a: { type: 'string', 'x-morph': '.pipe((s) => s + "!")' },
            b: { $ref: '#/$defs/B' },
          },
          not: { required: ['a', 'b'] },
          $defs: { B: { type: 'string' } },
        },
        { paramIn: 'query', unsafeCodeExtensions: true, exportType: false },
      ),
    ).toBe(`// @generated-with-unsafe-code-extensions

import { scope, type } from "arktype"

const $ = scope({BSchema:"string",QuerySchema:[{"a?":() => $.type("string").pipe((s) => s + "!"),"b?":"BSchema"},"=>",(data) => { const result: unknown = $.type([[{},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],":",(data: unknown): boolean => !type("unknown").narrow((data): boolean => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || $.type({a:"unknown",b:"unknown"}).allows(data)).allows(data)])(data); return result instanceof type.errors ? result : data }]})

const types = $.export()

export const QuerySchema = types.QuerySchema`)
  })

  it('reads a referenced int64 in a list as the bigint it is (#761)', () => {
    expect(
      schemaToArktype(
        {
          title: 'Query',
          type: 'object',
          properties: {
            ids: { type: 'array', items: { $ref: '#/$defs/Id' }, contains: { const: 3 } },
          },
          $defs: { Id: { type: 'integer', format: 'int64' } },
        },
        { paramIn: 'query', exportType: false },
      ),
    ).toBe(`import { scope, type } from "arktype"

const $ = scope({IdSchema:type("string").pipe((data, ctx) => (/^-?\\d+$/.test(data) ? globalThis.BigInt(data) : ctx.error("an integer"))).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n)),QuerySchema:{"ids?":[[["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>","IdSchema[]"],"=>",(data: bigint[]) => { const result: unknown = $.type(["unknown[]",":",(data: unknown[]) => data.some((item) => type("bigint").narrow((data, ctx) => data >= globalThis.BigInt(3) || ctx.reject({ code: "min", rule: 3 })).narrow((data, ctx) => data <= globalThis.BigInt(3) || ctx.reject({ code: "max", rule: 3 })).allows(item))])(data); return result instanceof type.errors ? result : data }]}})

const types = $.export()

export const QuerySchema = types.QuerySchema`)
  })
})

describe('#409: a union member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToArktype(
      {
        title: 'Query',
        type: 'object',
        properties: { level: { anyOf: [{ const: '1' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
      'import { type } from "arktype"',
    ])
  })
})

describe('#423: a union member no wire text reads as, past a member of another kind', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToArktype(
      {
        title: 'Query',
        type: 'object',
        properties: { flag: { anyOf: [{ type: 'boolean' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member',
      'import { type } from "arktype"',
    ])
  })
})

describe('#421: a union member no wire text reads as, past a $ref member', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToArktype(
      {
        title: 'Query',
        type: 'object',
        $defs: { One: { const: '1' } },
        properties: { level: { anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
      'import { scope, type } from "arktype"',
    ])
  })
})

// ArkType runs a narrow on each literal of a type as it builds the type, and an expression in
// the scope is built while `$` is still being declared: the module threw on import, and the
// callback had no return type for TypeScript to end the cycle at (#721).
describe('a not or an if that reaches the scope (#721)', () => {
  const team: JSONSchema = { $ref: '#/$defs/Team' }
  const not: JSONSchema = { allOf: [team] }
  const integerText =
    'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })'
  const isNoTeam = '(data: unknown): boolean => !$.type("TeamSchema").allows(data)'
  // A parameter's condition names the value read, so the definition stands in it as it is.
  const isNoTeamRead = `(data: unknown): boolean => !$.type("'core' | 'docs'").allows(data)`

  it.concurrent.each<[string, JSONSchema, GenerateOptions, string]>([
    ['any value, in a chain', { not }, {}, `type("unknown").narrow(${isNoTeam})`],
    [
      'any value beside null, in a tuple',
      { nullable: true, not },
      {},
      `[[type("unknown"),":",${isNoTeam}],"|","null"]`,
    ],
    [
      'any value beside null with a message, in a tuple',
      { nullable: true, not, 'x-not-message': 'no team' },
      {},
      `[[[type("unknown"),":",${isNoTeam}],"@","no team"],"|","null"]`,
    ],
    [
      'a const written as an expression, in a tuple',
      { const: "it's", not, 'x-not-message': 'no team' },
      {},
      `[[type.unit("it's"),":",${isNoTeam}],"@","no team"]`,
    ],
    [
      'an enum written as an expression, in a tuple for each branch',
      {
        type: 'string',
        enum: ["it's", 'core'],
        if: team,
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { const: 'core' },
        else: { const: 'b' },
      },
      {},
      `[[type.enumerated("it's","core"),":",(data: unknown): boolean => !$.type("TeamSchema").allows(data) || $.type("'core'").allows(data)],":",(data: unknown): boolean => $.type("TeamSchema").allows(data) || $.type("'b'").allows(data)]`,
    ],
    [
      'a const read from text, in a thunk',
      { type: 'integer', const: 5, not },
      { paramIn: 'query' },
      `() => $.type(${integerText}.to("5")).narrow(${isNoTeamRead})`,
    ],
    [
      'an enum read from text, in a thunk',
      { type: 'integer', enum: [1, 2], not },
      { paramIn: 'query' },
      `() => $.type(${integerText}.to("1 | 2")).narrow(${isNoTeamRead})`,
    ],
    [
      'any integer read from text, in a chain',
      { type: 'integer', not },
      { paramIn: 'query' },
      `${integerText}.narrow(${isNoTeamRead})`,
    ],
  ])('holds %s', (_, node, options, expected) => {
    const result = schemaToArktype(
      { title: 'Owner', ...node, $defs: { Team: { type: 'string', enum: ['core', 'docs'] } } },
      { exportType: false, ...options },
    )
    expect(result).toBe(`import { scope, type } from "arktype"

const $ = scope({TeamSchema:"'core' | 'docs'",OwnerSchema:${expected}})

const types = $.export()

export const OwnerSchema = types.OwnerSchema`)
  })

  it.concurrent.each<[string, JSONSchema, GenerateOptions, string]>([
    [
      'a branded list, in the thunk it is written as',
      { type: 'array', items: team, 'x-brand': 'Teams', not, $defs: { Team: { type: 'string' } } },
      {},
      `import { scope } from "arktype"

const $ = scope({TeamSchema:"string",OwnerSchema:() => $.type("TeamSchema[]").brand("Teams").narrow(${isNoTeam})})

const types = $.export()

export const OwnerSchema = types.OwnerSchema`,
    ],
    [
      'a list whose predicate does not reach the scope, in a tuple',
      { type: 'array', items: team, not: { const: 'x' }, $defs: { Team: { type: 'string' } } },
      {},
      `import { scope } from "arktype"

const types = scope({TeamSchema:"string",OwnerSchema:["TeamSchema[]",":",(data: unknown) => data !== "x"]}).export()

export const OwnerSchema = types.OwnerSchema`,
    ],
    [
      'an enum read from text outside a scope, in a chain',
      { type: 'integer', enum: [1, 2], not: { const: 1 } },
      { paramIn: 'query' },
      `import { type } from "arktype"

export const OwnerSchema = ${integerText}.to("1 | 2").narrow((data: unknown) => data !== 1)`,
    ],
    [
      'a text of the document that looks like a call of the scope, in a chain',
      { type: 'string', not: { const: '$.type(x)' } },
      {},
      `import { type } from "arktype"

export const OwnerSchema = type("string").narrow((data: unknown) => data !== "$.type(x)")`,
    ],
  ])('writes %s', (_, schema, options, expected) => {
    expect(schemaToArktype({ title: 'Owner', ...schema }, { exportType: false, ...options })).toBe(
      expected,
    )
  })
})

describe('a cyclic union is written ahead of the other scope entries (#559)', () => {
  it('moves the union its members reach again to the front, and nothing else', () => {
    const result = schemaToArktype({
      title: 'Tree',
      type: 'object',
      properties: { root: { $ref: '#/$defs/Node' } },
      $defs: {
        Leaf: { type: 'object', properties: { kind: { const: 'leaf' } }, required: ['kind'] },
        Branch: {
          type: 'object',
          properties: {
            kind: { const: 'branch' },
            children: { type: 'array', items: { $ref: '#/$defs/Node' } },
          },
          required: ['kind', 'children'],
        },
        Node: { oneOf: [{ $ref: '#/$defs/Leaf' }, { $ref: '#/$defs/Branch' }] },
        // A union nothing reaches again stays where it is written.
        Names: { anyOf: [{ type: 'string' }, { type: 'null' }] },
      },
    })
    expect(result).toBe(`import { scope } from "arktype"

const types = scope({NodeSchema:"LeafSchema | BranchSchema",LeafSchema:{kind:"'leaf'"},BranchSchema:{kind:"'branch'",children:"NodeSchema[]"},NamesSchema:"string | null",TreeSchema:[{"root?":"NodeSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export()

export const TreeSchema = types.TreeSchema

export type Tree = typeof TreeSchema.infer`)
  })
})

describe('a cyclic union is written first whatever order the document reads it in', () => {
  // `Node` leads back to itself through `Group` only, and `Group` reads the members before
  // it or after it. Read after them, every member is closed by the time `Node` is reached.
  it.each<[string, readonly string[]]>([
    ['the union read after its members', ['K0', 'K1', 'NodeSchema']],
    ['the union read before its members', ['NodeSchema', 'K0', 'K1']],
  ])('%s', (_, order) => {
    const result = schemaToArktype(
      {
        $ref: '#/$defs/Group',
        $defs: {
          Group: {
            type: 'object',
            properties: Object.fromEntries(
              order.map((name) => [name.toLowerCase(), { $ref: `#/$defs/${name}` }]),
            ),
          },
          K0: { type: 'object', properties: { group: { $ref: '#/$defs/Group' } } },
          K1: { type: 'object', properties: { group: { $ref: '#/$defs/Group' } } },
          Node: { oneOf: [{ $ref: '#/$defs/K0' }, { $ref: '#/$defs/K1' }] },
        },
      },
      { exportType: false },
    )
    expect(/scope\(\{(\w+):/u.exec(result)?.[1]).toBe('K0Schema')
  })
})

describe('a module is its comments, its import, what the root reads, the root and its type', () => {
  it.concurrent.each<[JSONSchema, GenerateOptions | undefined, string]>([
    [
      { type: 'string' },
      undefined,
      `import { type } from "arktype"

export const Schema = type("string")

export type Schema = typeof Schema.infer`,
    ],
    // A document with definitions declares a scope, and its root is the member read from it.
    [
      {
        title: 'Zoo',
        type: 'object',
        properties: { animal: { $ref: '#/$defs/Animal' } },
        required: ['animal'],
        $defs: { Animal: { type: 'string', description: 'd' } },
      },
      { exportType: false },
      `import { scope } from "arktype"

const types = scope({AnimalSchema:["string","@","d"],ZooSchema:{animal:"AnimalSchema"}}).export()

export const ZooSchema = types.ZooSchema`,
    ],
    // `x-allOf-message` at the root: the strict schema is declared ahead of the root, and the
    // exported type is read from it.
    [
      { title: 'Both', allOf: [{ type: 'string' }], 'x-allOf-message': 'bad' },
      undefined,
      `import { type } from "arktype"

const BothSchemaInner = type("string")

export const BothSchema = type('unknown').narrow((data, ctx) => {const result = BothSchemaInner(data); if (result instanceof type.errors) {for (const issue of result) ctx.reject({ message: "bad", path: issue.path }); return false;} return true;})

export type Both = typeof BothSchemaInner.infer`,
    ],
  ])('schemaToArktype(%o, %o)', (schema, options, expected) => {
    expect(schemaToArktype(schema, options)).toBe(expected)
  })
})

// `Order` and `OrderSchema` spell one `const`, and a root that shared it with a definition
// was left out with all it asserts.
describe('#717: a definition that spells the const of the root is declared beside it', () => {
  const wrapper = {
    type: 'object',
    properties: { order: { $ref: '#/$defs/Order' } },
    required: ['order'],
    $defs: { Order: { type: 'string' } },
  } as const

  it.concurrent.each([
    ['OrderSchema', 'OrderSchemaSchema', 'OrderSchema'],
    ['Order', 'OrderSchemaSchema', 'OrderSchema'],
    ['Envelope', 'OrderSchema', 'EnvelopeSchema'],
  ])('titled %s, the definition is %s and the root %s', (title, definition, root) => {
    expect(schemaToArktype({ title, ...wrapper }, { exportType: false })).toBe(
      `import { scope } from "arktype"

const types = scope({${definition}:"string",${root}:{order:"${definition}"}}).export()

export const ${root} = types.${root}`,
    )
  })

  it.concurrent.each<[string, JSONSchema, GenerateOptions | undefined, string]>([
    [
      'in a list of a parameter',
      {
        title: 'Order',
        type: 'object',
        properties: { list: { type: 'array', items: { $ref: '#/$defs/Order' } } },
        required: ['list'],
        $defs: { Order: { type: 'string' } },
      },
      { exportType: false, paramIn: 'query' },
      `import { scope } from "arktype"

const types = scope({OrderSchemaSchema:"string",OrderSchema:{list:[["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>","OrderSchemaSchema[]"]}}).export()

export const OrderSchema = types.OrderSchema`,
    ],
    [
      'of a property read as JSON',
      { title: 'Order', ...wrapper },
      {
        exportType: false,
        paramIn: 'query',
        properties: { order: { contentType: 'application/json' } },
      },
      `import { scope } from "arktype"

const types = scope({OrderSchemaSchema:"string",OrderSchema:{order:[["unknown","=>",(data,ctx)=>{if(typeof data!=='string')return data;try{return globalThis.JSON.parse(data)}catch{return ctx.error("JSON text")}}],"|>","OrderSchemaSchema"]}}).export()

export const OrderSchema = types.OrderSchema`,
    ],
    [
      'on a cycle',
      {
        title: 'Node',
        type: 'object',
        properties: { first: { $ref: '#/$defs/Node' } },
        required: ['first'],
        $defs: {
          Node: { type: 'array', items: { anyOf: [{ $ref: '#' }, { $ref: '#/$defs/Node' }] } },
        },
      },
      undefined,
      `import { scope } from "arktype"

const types = scope({NodeSchema:{first:"NodeSchemaSchema"},NodeSchemaSchema:["NodeSchema | NodeSchemaSchema","[]"]}).export()

export const NodeSchema = types.NodeSchema

export type Node = typeof NodeSchema.infer`,
    ],
  ])('a reference %s reads it', (_, schema, options, expected) => {
    expect(schemaToArktype(schema, options)).toBe(expected)
  })
})

// An entry that is a thunk is typed through `$`, so naming it made the scope `any` (#727).
describe('a definition with a brand or readonly (#727)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'array', items: { type: 'string' }, 'x-readonly': true },
      '[() => $.type("string[]").readonly(),"|","never"]',
    ],
    [{ type: 'string', 'x-brand': 'Tag' }, '[() => $.type("string").brand("Tag"),"|","never"]'],
  ])('%o is a member of a tuple', (definition, expected) => {
    expect(
      schemaToArktype(
        {
          title: 'Post',
          type: 'array',
          items: { $ref: '#/$defs/Tag' },
          $defs: { Tag: definition },
        },
        { exportType: false },
      ),
    ).toBe(`import { scope } from "arktype"

const $ = scope({TagSchema:${expected},PostSchema:"TagSchema[]"})

const types = $.export()

export const PostSchema = types.PostSchema`)
  })
})

// A bare `type(...)` cannot name itself, and a thunk of the root overflows the stack (#726).
describe('a root that refers to itself (#726)', () => {
  const tree: JSONSchema = { title: 'Tree', type: 'array', items: { $ref: '#' } }

  it.concurrent.each<[JSONSchema, GenerateOptions]>([
    [tree, {}],
    [tree, { readonly: true }],
    [{ ...tree, 'x-readonly': true, 'x-brand': 'Tree' }, {}],
  ])('schemaToArktype(%o, %o) is an entry of a scope', (schema, options) => {
    expect(schemaToArktype(schema, { ...options, exportType: false }))
      .toBe(`import { scope } from "arktype"

const types = scope({TreeSchema:"TreeSchema[]"}).export()

export const TreeSchema = types.TreeSchema`)
  })
})

// Under a root read as JSON, a definition is reached from inside the JSON value only, and read
// each value as JSON text again: `"abc"` was refused, and `"5"` read as `5` (#876).
describe('#876: a definition under a root read as JSON reads no text', () => {
  const options: GenerateOptions = {
    exportType: false,
    paramIn: 'query',
    contentType: 'application/json',
  }

  it.concurrent.each<[string, JSONSchema, string]>([
    [
      'a definition a property refers to',
      {
        title: 'Filter',
        type: 'object',
        properties: { name: { $ref: '#/$defs/Name' }, count: { $ref: '#/$defs/Count' } },
        $defs: { Name: { type: 'string' }, Count: { type: 'integer' } },
      },
      `import { scope } from "arktype"

const types = scope({CountSchema:"number.integer",NameSchema:"string",FilterSchema:[["unknown","=>",(data,ctx)=>{if(typeof data!=='string')return data;try{return globalThis.JSON.parse(data)}catch{return ctx.error("JSON text")}}],"|>",[{"name?":"NameSchema","count?":"CountSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]]}).export()

export const FilterSchema = types.FilterSchema`,
    ],
    [
      'the definition a root that is a reference names',
      { title: 'Word', $ref: '#/$defs/Name', $defs: { Name: { type: 'string' } } },
      `import { scope } from "arktype"

const types = scope({NameSchema:"string",WordSchema:[["unknown","=>",(data,ctx)=>{if(typeof data!=='string')return data;try{return globalThis.JSON.parse(data)}catch{return ctx.error("JSON text")}}],"|>","NameSchema"]}).export()

export const WordSchema = types.WordSchema`,
    ],
  ])('%s', (_, schema, expected) => {
    expect(schemaToArktype(schema, options)).toBe(expected)
  })
})
