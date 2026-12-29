import { describe, expect, it } from 'vite-plus/test'

import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { schemaToZod } from './index.js'

describe('schemaToZod', () => {
  it('should generate simple schema without definitions', () => {
    const result = schemaToZod({
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    })
    const expected = `import * as z from 'zod'

export const Schema = z.object({name:z.string(),age:z.number().exactOptional()})

export type Schema = z.infer<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with title', () => {
    const result = schemaToZod({
      title: 'User',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import * as z from 'zod'

export const UserSchema = z.object({name:z.string().exactOptional()})

export type User = z.infer<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with self-referencing types', () => {
    const result = schemaToZod({
      title: 'Node',
      type: 'object',
      definitions: {
        Node: {
          type: 'object',
          properties: {
            children: {
              type: 'array',
              items: { $ref: '#/definitions/Node' },
            },
          },
        },
      },
    })
    const expected = `import * as z from 'zod'

export const NodeSchema = z.object({get children(){return z.array(NodeSchema).exactOptional()}})

export type Node = z.infer<typeof NodeSchema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with multiple definitions', () => {
    const result = schemaToZod({
      title: 'A',
      type: 'object',
      properties: {
        b: { $ref: '#/definitions/B' },
      },
      definitions: {
        B: {
          type: 'object',
          properties: {
            c: { $ref: '#/definitions/C' },
          },
        },
        C: { type: 'string' },
      },
    })
    const expected = `import * as z from 'zod'

const CSchema = z.string()

const BSchema = z.object({c:CSchema.exactOptional()})

export const ASchema = z.object({b:BSchema.exactOptional()})

export type A = z.infer<typeof ASchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with $defs instead of definitions', () => {
    const result = schemaToZod({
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
    const expected = `import * as z from 'zod'

const AddressSchema = z.object({street:z.string().exactOptional()})

export const UserSchema = z.object({address:AddressSchema.exactOptional()})

export type User = z.infer<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should handle circular dependencies gracefully', () => {
    const result = schemaToZod({
      title: 'A',
      type: 'object',
      definitions: {
        A: {
          type: 'object',
          properties: {
            b: { $ref: '#/definitions/B' },
          },
        },
        B: {
          type: 'object',
          properties: {
            a: { $ref: '#/definitions/A' },
          },
        },
      },
    })
    const expected = `import * as z from 'zod'

const BSchema = z.object({get a(){return ASchema.exactOptional()}})

export const ASchema = z.object({b:BSchema.exactOptional()})

export type A = z.infer<typeof ASchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with direct self reference', () => {
    const result = schemaToZod({
      title: 'Schema',
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: { $ref: '#' },
        },
      },
    })
    const expected = `import * as z from 'zod'

export const Schema = z.object({get children(){return z.array(Schema).exactOptional()}})

export type Schema = z.infer<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should handle schema without title', () => {
    const result = schemaToZod({
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import * as z from 'zod'

export const Schema = z.object({name:z.string().exactOptional()})

export type Schema = z.infer<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with oneOf', () => {
    const result = schemaToZod({
      title: 'Union',
      type: 'object',
      properties: {
        value: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const UnionSchema = z.object({value:z.xor([z.string(),z.number()]).exactOptional()})

export type Union = z.infer<typeof UnionSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with anyOf', () => {
    const result = schemaToZod({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const AnyOfSchema = z.object({value:z.union([z.string(),z.number()]).exactOptional()})

export type AnyOf = z.infer<typeof AnyOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with allOf', () => {
    const result = schemaToZod({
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
    const expected = `import * as z from 'zod'

export const AllOfSchema = z.object({value:z.intersection(z.object({name:z.string().exactOptional()}),z.object({age:z.number().exactOptional()})).exactOptional()})

export type AllOf = z.infer<typeof AllOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with enum', () => {
    const result = schemaToZod({
      title: 'Enum',
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive'],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const EnumSchema = z.object({status:z.enum(["active","inactive"]).exactOptional()})

export type Enum = z.infer<typeof EnumSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with const', () => {
    const result = schemaToZod({
      title: 'Const',
      type: 'object',
      properties: {
        type: {
          const: 'user',
        },
      },
    })
    const expected = `import * as z from 'zod'

export const ConstSchema = z.object({type:z.literal("user").exactOptional()})

export type Const = z.infer<typeof ConstSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with array', () => {
    const result = schemaToZod({
      title: 'Array',
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    })
    const expected = `import * as z from 'zod'

export const ArraySchema = z.object({items:z.array(z.string()).exactOptional()})

export type ArrayType = z.infer<typeof ArraySchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with nested objects', () => {
    const result = schemaToZod({
      title: 'Nested',
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            age: { type: 'number' },
          },
        },
      },
    })
    const expected = `import * as z from 'zod'

export const NestedSchema = z.object({user:z.object({name:z.string().exactOptional(),age:z.number().exactOptional()}).exactOptional()})

export type Nested = z.infer<typeof NestedSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with required properties', () => {
    const result = schemaToZod({
      title: 'Required',
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name', 'age'],
    })
    const expected = `import * as z from 'zod'

export const RequiredSchema = z.object({name:z.string(),age:z.number()})

export type RequiredType = z.infer<typeof RequiredSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with additionalProperties', () => {
    const result = schemaToZod({
      title: 'Additional',
      type: 'object',
      additionalProperties: { type: 'string' },
    })
    const expected = `import * as z from 'zod'

export const AdditionalSchema = z.record(z.string(),z.string())

export type Additional = z.infer<typeof AdditionalSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with format', () => {
    const result = schemaToZod({
      title: 'Format',
      type: 'object',
      properties: {
        email: {
          type: 'string',
          format: 'email',
        },
        uuid: {
          type: 'string',
          format: 'uuid',
        },
      },
    })
    const expected = `import * as z from 'zod'

export const FormatSchema = z.object({email:z.email().exactOptional(),uuid:z.uuid().exactOptional()})

export type Format = z.infer<typeof FormatSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with pattern', () => {
    const result = schemaToZod({
      title: 'Pattern',
      type: 'object',
      properties: {
        phone: {
          type: 'string',
          pattern: '^d+$',
        },
      },
    })

    const expected = `import * as z from 'zod'

export const PatternSchema = z.object({phone:z.string().regex(/^d+$/).exactOptional()})

export type Pattern = z.infer<typeof PatternSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minimum/maximum', () => {
    const result = schemaToZod({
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
    const expected = `import * as z from 'zod'

export const MinMaxSchema = z.object({age:z.number().min(0).max(120).exactOptional()})

export type MinMax = z.infer<typeof MinMaxSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minLength/maxLength', () => {
    const result = schemaToZod({
      title: 'Length',
      type: 'object',
      properties: {
        name: {
          type: 'string',
          minLength: 1,
          maxLength: 100,
        },
      },
    })
    const expected = `import * as z from 'zod'

export const LengthSchema = z.object({name:z.string().min(1).max(100).exactOptional()})

export type Length = z.infer<typeof LengthSchema>`
    expect(result).toBe(expected)
  })

  it('should omit type export when exportType is false', () => {
    const result = schemaToZod(
      {
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      { exportType: false },
    )
    const expected = `import * as z from 'zod'

export const Schema = z.object({name:z.string().exactOptional()})`
    expect(result).toBe(expected)
  })

  it('should drop a scalar default on an array schema', () => {
    const result = schemaToZod(
      {
        title: 'Criteria',
        type: 'array',
        items: { type: 'string' },
        default: 'eval',
      },
      { exportType: false },
    )
    const expected = `import * as z from 'zod'

export const CriteriaSchema = z.array(z.string())`
    expect(result).toBe(expected)
  })

  it('should handle allOf with default value', () => {
    const result = schemaToZod({
      title: 'WithDefault',
      type: 'object',
      properties: {
        status: {
          allOf: [{ type: 'string' }, { default: 'active' }],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const WithDefaultSchema = z.object({status:z.string().default("active").exactOptional()})

export type WithDefault = z.infer<typeof WithDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle allOf with nullable and default', () => {
    const result = schemaToZod({
      title: 'NullDefault',
      type: 'object',
      properties: {
        value: {
          allOf: [{ type: 'string' }, { default: 'x' }, { type: 'null' }],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const NullDefaultSchema = z.object({value:z.string().nullable().default("x").exactOptional()})

export type NullDefault = z.infer<typeof NullDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle date type', () => {
    const result = schemaToZod({
      title: 'D',
      type: 'date',
    })
    const expected = `import * as z from 'zod'

export const DSchema = z.date()

export type D = z.infer<typeof DSchema>`
    expect(result).toBe(expected)
  })

  it('should handle null type', () => {
    const result = schemaToZod({
      title: 'N',
      type: 'null',
    })
    const expected = `import * as z from 'zod'

export const NSchema = z.null()

export type N = z.infer<typeof NSchema>`
    expect(result).toBe(expected)
  })

  it('should handle anyOf combinator', () => {
    const result = schemaToZod({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import * as z from 'zod'

export const AnyOfSchema = z.object({value:z.union([z.string(),z.number()]).exactOptional()})

export type AnyOf = z.infer<typeof AnyOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems/maxItems', () => {
    const result = schemaToZod({
      title: 'Arr',
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
      },
      required: ['tags'],
    })
    const expected = `import * as z from 'zod'

export const ArrSchema = z.object({tags:z.array(z.string()).min(1).max(10)})

export type Arr = z.infer<typeof ArrSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with fixed length', () => {
    const result = schemaToZod({
      title: 'Fixed',
      type: 'object',
      properties: {
        pair: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      },
      required: ['pair'],
    })
    const expected = `import * as z from 'zod'

export const FixedSchema = z.object({pair:z.array(z.number()).length(3)})

export type Fixed = z.infer<typeof FixedSchema>`
    expect(result).toBe(expected)
  })

  it('should handle default boolean value', () => {
    const result = schemaToZod({
      title: 'Def',
      type: 'object',
      properties: {
        enabled: { type: 'boolean', default: true },
      },
    })
    const expected = `import * as z from 'zod'

export const DefSchema = z.object({enabled:z.boolean().default(true).exactOptional()})

export type Def = z.infer<typeof DefSchema>`
    expect(result).toBe(expected)
  })

  it('should handle nullable string', () => {
    const result = schemaToZod({
      title: 'Null',
      type: 'object',
      properties: {
        value: { type: 'string', nullable: true },
      },
      required: ['value'],
    })
    const expected = `import * as z from 'zod'

export const NullSchema = z.object({value:z.string().nullable()})

export type Null = z.infer<typeof NullSchema>`
    expect(result).toBe(expected)
  })

  it('should handle object type without properties', () => {
    const result = schemaToZod({
      title: 'Empty',
      type: 'object',
    })
    const expected = `import * as z from 'zod'

export const EmptySchema = z.object({})

export type Empty = z.infer<typeof EmptySchema>`
    expect(result).toBe(expected)
  })

  describe('openapi option', () => {
    it('should use toIdentifierPascalCase for title with hyphens', () => {
      const result = schemaToZod(
        {
          title: 'user-profile',
          type: 'object',
          properties: {
            name: { type: 'string' },
          },
          required: ['name'],
        },
        { openapi: true },
      )
      const expected = `import * as z from 'zod'

export const UserProfileSchema = z.object({name:z.string()})

export type UserProfile = z.infer<typeof UserProfileSchema>`
      expect(result).toBe(expected)
    })

    it('should resolve $ref with OpenAPI component suffixes', () => {
      const result = schemaToZod(
        {
          title: 'Order',
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            status: { type: 'string' },
          },
          required: ['user', 'status'],
        },
        { openapi: true },
      )
      const expected = `import * as z from 'zod'

export const OrderSchema = z.object({user:UserSchema,status:z.string()})

export type Order = z.infer<typeof OrderSchema>`
      expect(result).toBe(expected)
    })

    it('should handle definitions with openapi naming', () => {
      const result = schemaToZod(
        {
          title: 'root-schema',
          type: 'object',
          properties: {
            address: { $ref: '#/$defs/street-address' },
          },
          required: ['address'],
          $defs: {
            'street-address': {
              type: 'object',
              properties: {
                city: { type: 'string' },
              },
              required: ['city'],
            },
          },
        },
        { openapi: true },
      )
      const expected = `import * as z from 'zod'

const StreetAddressSchema = z.object({city:z.string()})

export const RootSchema = z.object({address:StreetAddressSchema})

export type Root = z.infer<typeof RootSchema>`
      expect(result).toBe(expected)
    })

    it('should not affect output when openapi is false', () => {
      const schema = {
        title: 'user-profile',
        type: 'object' as const,
        properties: {
          name: { type: 'string' as const },
        },
        required: ['name'] as const,
      }
      const withoutOpenapi = schemaToZod(schema)
      const withOpenapiOff = schemaToZod(schema, { openapi: false })
      expect(withoutOpenapi).toBe(withOpenapiOff)
    })
  })

  describe('readonly option', () => {
    it('should generate readonly object schema', () => {
      const result = schemaToZod(
        {
          title: 'User',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import * as z from 'zod'\n\nexport const UserSchema = z.object({name:z.string()}).readonly()`,
      )
    })

    it('should generate readonly array in object', () => {
      const result = schemaToZod(
        {
          title: 'List',
          type: 'object',
          properties: {
            items: { type: 'array', items: { type: 'string' } },
          },
          required: ['items'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import * as z from 'zod'\n\nexport const ListSchema = z.object({items:z.array(z.string()).readonly()}).readonly()`,
      )
    })

    it('should generate readonly with definitions', () => {
      const result = schemaToZod(
        {
          title: 'Root',
          type: 'object',
          definitions: {
            Item: {
              type: 'object',
              properties: { id: { type: 'integer' } },
              required: ['id'],
            },
          },
          properties: {
            items: { type: 'array', items: { $ref: '#/definitions/Item' } },
          },
          required: ['items'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import * as z from 'zod'\n\nconst ItemSchema = z.object({id:z.int()}).readonly()\n\nexport const RootSchema = z.object({items:z.array(ItemSchema).readonly()}).readonly()`,
      )
    })

    it('should not affect primitive types', () => {
      const result = schemaToZod(
        { title: 'Name', type: 'string' },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(`import * as z from 'zod'\n\nexport const NameSchema = z.string()`)
    })
  })

  describe('self-reference and circular schemas', () => {
    it('should handle direct self-reference ($ref: "#")', () => {
      const result = schemaToZod({
        title: 'Tree',
        type: 'object',
        properties: {
          children: { type: 'array', items: { $ref: '#' } },
        },
      })
      const expected = `import * as z from 'zod'

export const TreeSchema = z.object({get children(){return z.array(TreeSchema).exactOptional()}})

export type Tree = z.infer<typeof TreeSchema>`
      expect(result).toBe(expected)
    })

    it('should handle circular A→B→A reference', () => {
      const result = schemaToZod(
        {
          title: 'A',
          type: 'object',
          definitions: {
            A: {
              type: 'object',
              properties: { b: { $ref: '#/definitions/B' } },
            },
            B: {
              type: 'object',
              properties: { a: { $ref: '#/definitions/A' } },
            },
          },
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

const BSchema = z.object({get a(){return ASchema.exactOptional()}})

export const ASchema = z.object({b:BSchema.exactOptional()})`
      expect(result).toBe(expected)
    })

    it('should handle deep $ref chain (A→B→C)', () => {
      const result = schemaToZod(
        {
          title: 'Root',
          type: 'object',
          definitions: {
            Inner: { type: 'string' },
            Middle: {
              type: 'object',
              properties: { inner: { $ref: '#/definitions/Inner' } },
            },
          },
          properties: {
            mid: { $ref: '#/definitions/Middle' },
          },
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

const InnerSchema = z.string()

const MiddleSchema = z.object({inner:InnerSchema.exactOptional()})

export const RootSchema = z.object({mid:MiddleSchema.exactOptional()})`
      expect(result).toBe(expected)
    })

    it('should handle root name in definitions', () => {
      const result = schemaToZod(
        {
          title: 'Node',
          type: 'object',
          definitions: {
            Node: {
              type: 'object',
              properties: {
                value: { type: 'string' },
                next: { $ref: '#/definitions/Node' },
              },
              required: ['value'],
            },
          },
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

export const NodeSchema = z.object({value:z.string(),get next(){return NodeSchema.exactOptional()}})`
      expect(result).toBe(expected)
    })

    it('should handle $defs with nested arrays', () => {
      const result = schemaToZod(
        {
          title: 'Doc',
          type: 'object',
          $defs: {
            Tag: { type: 'string' },
          },
          properties: {
            tags: { type: 'array', items: { $ref: '#/$defs/Tag' } },
          },
          required: ['tags'],
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

const TagSchema = z.string()

export const DocSchema = z.object({tags:z.array(TagSchema)})`
      expect(result).toBe(expected)
    })
  })

  describe('complex schemas', () => {
    it('should handle nullable + default + enum', () => {
      const result = schemaToZod(
        {
          title: 'Status',
          type: 'object',
          properties: {
            role: { type: 'string', enum: ['admin', 'user'], default: 'user' },
            active: { type: 'boolean', nullable: true, default: true },
          },
          required: ['role'],
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

export const StatusSchema = z.object({role:z.enum(["admin","user"]).default("user"),active:z.boolean().nullable().default(true).exactOptional()})`
      expect(result).toBe(expected)
    })

    it('should handle allOf with nullable and default', () => {
      const result = schemaToZod(
        {
          title: 'Config',
          type: 'object',
          properties: {
            value: {
              allOf: [{ type: 'string' }, { default: 'hello' }, { type: 'null' }],
            },
          },
          required: ['value'],
        },
        { exportType: false },
      )
      const expected = `import * as z from 'zod'

export const ConfigSchema = z.object({value:z.string().nullable().default("hello")})`
      expect(result).toBe(expected)
    })

    it('should handle empty schema', () => {
      const result = schemaToZod({}, { exportType: false })
      expect(result).toBe(`import * as z from 'zod'\n\nexport const Schema = z.any()`)
    })

    it('should handle openapi option with title', () => {
      const result = schemaToZod(
        {
          title: 'user-profile',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { openapi: true, exportType: false },
      )
      expect(result).toBe(
        `import * as z from 'zod'\n\nexport const UserProfileSchema = z.object({name:z.string()})`,
      )
    })
  })

  describe('x-brand', () => {
    it('should generate branded properties in object', () => {
      const result = schemaToZod({
        title: 'User',
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', 'x-brand': 'UserId' },
          name: { type: 'string' },
        },
        required: ['id', 'name'],
      })
      const expected = `import * as z from 'zod'

export const UserSchema = z.object({id:z.uuid().brand<"UserId">(),name:z.string()})

export type User = z.infer<typeof UserSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded number with constraints', () => {
      const result = schemaToZod({
        title: 'Product',
        type: 'object',
        properties: {
          price: { type: 'number', minimum: 0, 'x-brand': 'Price' },
          quantity: { type: 'integer', minimum: 0, 'x-brand': 'Quantity' },
        },
        required: ['price', 'quantity'],
      })
      const expected = `import * as z from 'zod'

export const ProductSchema = z.object({price:z.number().min(0).brand<"Price">(),quantity:z.int().min(0).brand<"Quantity">()})

export type Product = z.infer<typeof ProductSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded array', () => {
      const result = schemaToZod({
        title: 'TagList',
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 10,
        'x-brand': 'Tags',
      })
      const expected = `import * as z from 'zod'

export const TagListSchema = z.array(z.string()).min(1).max(10).brand<"Tags">()

export type TagList = z.infer<typeof TagListSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with email format', () => {
      const result = schemaToZod({
        title: 'Email',
        type: 'string',
        format: 'email',
        'x-brand': 'Email',
      })
      const expected = `import * as z from 'zod'

export const EmailSchema = z.email().brand<"Email">()

export type Email = z.infer<typeof EmailSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded nullable string', () => {
      const result = schemaToZod({
        title: 'NullableId',
        type: 'object',
        properties: {
          id: { type: 'string', nullable: true, 'x-brand': 'NullableId' },
        },
        required: ['id'],
      })
      const expected = `import * as z from 'zod'

export const NullableIdSchema = z.object({id:z.string().nullable().brand<"NullableId">()})

export type NullableId = z.infer<typeof NullableIdSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with default', () => {
      const result = schemaToZod({
        title: 'Config',
        type: 'object',
        properties: {
          role: { type: 'string', default: 'user', 'x-brand': 'Role' },
        },
        required: ['role'],
      })
      const expected = `import * as z from 'zod'

export const ConfigSchema = z.object({role:z.string().default("user").brand<"Role">()})

export type Config = z.infer<typeof ConfigSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with minLength/maxLength', () => {
      const result = schemaToZod({
        title: 'Username',
        type: 'string',
        minLength: 3,
        maxLength: 20,
        'x-brand': 'Username',
      })
      const expected = `import * as z from 'zod'

export const UsernameSchema = z.string().min(3).max(20).brand<"Username">()

export type Username = z.infer<typeof UsernameSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded boolean', () => {
      const result = schemaToZod({
        title: 'Flag',
        type: 'boolean',
        'x-brand': 'Flag',
      })
      const expected = `import * as z from 'zod'

export const FlagSchema = z.boolean().brand<"Flag">()

export type Flag = z.infer<typeof FlagSchema>`
      expect(result).toBe(expected)
    })

    it('should not add brand when x-brand is absent', () => {
      const result = schemaToZod({
        title: 'Plain',
        type: 'string',
      })
      const expected = `import * as z from 'zod'

export const PlainSchema = z.string()

export type Plain = z.infer<typeof PlainSchema>`
      expect(result).toBe(expected)
    })
  })
})

describe('#292: an enum member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToZod(
      { title: 'Query', type: 'object', properties: { level: { enum: ['1', 1, 2] } } },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member',
      "import * as z from 'zod'",
    ])
  })
})

describe('#409: a union member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToZod(
      {
        title: 'Query',
        type: 'object',
        properties: { level: { anyOf: [{ const: '1' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
      "import * as z from 'zod'",
    ])
  })
})

describe('#423: a union member no wire text reads as, past a member of another kind', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToZod(
      {
        title: 'Query',
        type: 'object',
        properties: { flag: { anyOf: [{ type: 'boolean' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member',
      "import * as z from 'zod'",
    ])
  })
})

describe('#421: a union member no wire text reads as, past a $ref member', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToZod(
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
      "import * as z from 'zod'",
    ])
  })
})

// #216: definitions handed over in the options are read as the document's own are.
describe('schemaToZod with definitions from the caller', () => {
  const schema = {
    type: 'object',
    properties: {
      side: { $ref: '#/components/schemas/Direction', default: 'Left' },
      direction: { $ref: '#/components/schemas/Direction', default: 'right' },
    },
  } as const
  const definitions = { Direction: { type: 'string', enum: ['Left', 'Right'] } } as const

  it('reads a default beside a $ref against the definition it names', () => {
    expect(schemaToZod(schema, { exportType: false, openapi: true, definitions })).toBe(
      'import * as z from \'zod\'\n\nexport const Schema = z.object({side:DirectionSchema.default("Left").exactOptional(),direction:DirectionSchema.exactOptional()})',
    )
  })

  it('does not trip on a keyword of the wrong type in one of them', () => {
    const malformed = { Direction: JSON.parse('{"type":"string","allOf":{},"enum":"x"}') }
    expect(() =>
      schemaToZod(schema, { exportType: false, openapi: true, definitions: malformed }),
    ).not.toThrow()
  })
})

describe('a module is its comments, its import, what the root reads, the root and its type', () => {
  it.concurrent.each<[JSONSchema, GenerateOptions | undefined, string]>([
    [
      { type: 'string' },
      undefined,
      `import * as z from 'zod'

export const Schema = z.string()

export type Schema = z.infer<typeof Schema>`,
    ],
    // What the root reads is declared ahead of it, and the root reads it by its `const`.
    [
      {
        title: 'Zoo',
        type: 'object',
        properties: { animal: { $ref: '#/$defs/Animal' } },
        required: ['animal'],
        $defs: { Animal: { type: 'string' } },
      },
      { exportType: false },
      `import * as z from 'zod'

const AnimalSchema = z.string()

export const ZooSchema = z.object({animal:AnimalSchema})`,
    ],
    [
      { type: 'string', 'x-transform': '.transform((value) => value.trim())' },
      { exportType: false, unsafeCodeExtensions: true },
      `// @generated-with-unsafe-code-extensions

import * as z from 'zod'

export const Schema = z.string().transform((value) => value.trim())`,
    ],
    [
      { title: 'Flag', oneOf: [{ type: 'integer' }, { type: 'string', enum: ['1'] }] },
      { exportType: false, paramIn: 'query' },
      `// ⚠️ union member "1" is never read from the wire: its text "1" reads as the earlier integer member

import * as z from 'zod'

export const FlagSchema = z.union([z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()),z.literal("1")])`,
    ],
  ])('schemaToZod(%o, %o)', (schema, options, expected) => {
    expect(schemaToZod(schema, options)).toBe(expected)
  })
})

describe('a reference is the const it names, and one declared after it is read in a getter', () => {
  it('reads a name a cycle closes in a getter, and the one declared before it bare', () => {
    expect(
      schemaToZod({
        title: 'A',
        type: 'object',
        properties: { b: { $ref: '#/$defs/B' } },
        $defs: {
          B: {
            type: 'object',
            properties: {
              a: { $ref: '#/$defs/A' },
              list: { type: 'array', items: { $ref: '#/$defs/B' } },
            },
          },
        },
      }),
    ).toBe(`import * as z from 'zod'

const BSchema = z.object({get a(){return ASchema.exactOptional()},get list(){return z.array(BSchema).exactOptional()}})

export const ASchema = z.object({b:BSchema.exactOptional()})

export type A = z.infer<typeof ASchema>`)
  })

  // No object property closes the cycle of a tuple holding itself: it is read through
  // `z.lazy`, and the type TypeScript cannot infer is written out (TS7022).
  it.each<[GenerateOptions | undefined, string]>([
    [undefined, 'export type Pair'],
    [{ exportType: false }, 'type Pair'],
  ])('writes out the type of a cycle no object property closes (%o)', (options, declaration) => {
    expect(
      schemaToZod(
        {
          title: 'Pair',
          type: 'array',
          prefixItems: [{ type: 'string' }, { $ref: '#' }],
          items: false,
        },
        options,
      ),
    ).toBe(`import * as z from 'zod'

${declaration} = [(string | undefined)?, (Pair | undefined)?]

export const PairSchema: z.ZodType<Pair> = z.tuple([z.string().optional(),z.lazy(() => PairSchema).optional()])`)
  })

  // The getters of a cycle stand in the argument of the `.pipe(...)` its own `not` is checked
  // ahead of, where TypeScript needs the type of the `const` written out. In a property the
  // same pipe is read when the getter runs, and the type is inferred (#723).
  it('writes out the type of a cycle that a not beside a combinator is checked ahead of', () => {
    const node: JSONSchema = { $ref: '#/$defs/Node' }
    const cow: JSONSchema = { type: 'object', required: ['moo'] }
    const next: JSONSchema = { type: 'object', properties: { next: node } }
    const tree = (definition: JSONSchema) =>
      schemaToZod(
        { title: 'Tree', type: 'array', items: node, $defs: { Node: definition } },
        { exportType: false },
      )
    expect(tree({ anyOf: [next, { type: 'null' }], not: cow })).toBe(`import * as z from 'zod'

type Node = ({next?: Node} | null)

const NodeSchema: z.ZodType<Node> = z.unknown().refine((val) => !z.looseObject({}).refine((val)=>["moo"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val).success).pipe(z.union([z.object({get next(){return NodeSchema.exactOptional()}}),z.null()]))

export const TreeSchema = z.array(NodeSchema)`)
    expect(tree({ type: 'object', properties: { next: { anyOf: [node], not: cow } } }))
      .toBe(`import * as z from 'zod'

const NodeSchema = z.object({get next(){return z.unknown().refine((val) => !z.looseObject({}).refine((val)=>["moo"].every((key)=>globalThis.Object.hasOwn(val,key))).safeParse(val).success).pipe(z.union([NodeSchema])).exactOptional()}})

export const TreeSchema = z.array(NodeSchema)`)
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
    expect(schemaToZod({ title, ...wrapper }, { exportType: false })).toBe(
      `import * as z from 'zod'

const ${definition} = z.string()

export const ${root} = z.object({order:${definition}})`,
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
      `import * as z from 'zod'

const OrderSchemaSchema = z.string()

export const OrderSchema = z.object({list:z.preprocess((val)=>(val===undefined||globalThis.Array.isArray(val)?val:[val]),z.array(OrderSchemaSchema))})`,
    ],
    [
      'of a property read as JSON',
      { title: 'Order', ...wrapper },
      {
        exportType: false,
        paramIn: 'query',
        properties: { order: { contentType: 'application/json' } },
      },
      `import * as z from 'zod'

const OrderSchemaSchema = z.string()

export const OrderSchema = z.object({order:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(OrderSchemaSchema)})`,
    ],
    [
      'inside a not',
      {
        title: 'Order',
        type: 'object',
        properties: {
          held: {
            not: {
              type: 'object',
              properties: { order: { $ref: '#/$defs/Order' } },
              required: ['order'],
            },
          },
        },
        required: ['held'],
        $defs: { Order: { type: 'string' } },
      },
      { exportType: false },
      `import * as z from 'zod'

const OrderSchemaSchema = z.string()

export const OrderSchema = z.object({held:z.any().refine((val) => !z.object({order:OrderSchemaSchema}).safeParse(val).success)})`,
    ],
    [
      'on a cycle, in its type as well,',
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
      `import * as z from 'zod'

type NodeSchema = (Node | NodeSchema)[]

const NodeSchemaSchema: z.ZodType<NodeSchema> = z.array(z.union([z.lazy(() => NodeSchema),z.lazy(() => NodeSchemaSchema)]))

export type Node = {first: NodeSchema}

export const NodeSchema: z.ZodType<Node> = z.object({first:NodeSchemaSchema})`,
    ],
  ])('a reference %s reads it', (_, schema, options, expected) => {
    expect(schemaToZod(schema, options)).toBe(expected)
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
      `import * as z from 'zod'

const CountSchema = z.int()

const NameSchema = z.string()

export const FilterSchema = ((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(z.object({name:NameSchema.exactOptional(),count:CountSchema.exactOptional()}))`,
    ],
    [
      'the definition a root that is a reference names',
      { title: 'Word', $ref: '#/$defs/Name', $defs: { Name: { type: 'string' } } },
      `import * as z from 'zod'

const NameSchema = z.string()

export const WordSchema = ((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(NameSchema)`,
    ],
  ])('%s', (_, schema, expected) => {
    expect(schemaToZod(schema, options)).toBe(expected)
  })
})

// A parameter read as JSON types its input as the value of its schema, through an arrow called
// on that schema. One that reads the `const` being declared keeps the untyped readers: its type
// would name itself, which TypeScript reads as circular (TS7022, #873 review).
describe('#873: a parameter read as JSON that refers to the schema being declared', () => {
  it.concurrent.each<[string, JSONSchema, GenerateOptions, string]>([
    [
      'a property that refers to the root',
      {
        title: 'Search',
        type: 'object',
        properties: { filter: { $ref: '#' }, q: { type: 'string' } },
      },
      {
        exportType: false,
        paramIn: 'query',
        properties: { filter: { contentType: 'application/json' } },
      },
      `import * as z from 'zod'

export const SearchSchema = z.object({get filter(){return z.preprocess((val,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},SearchSchema).exactOptional()},q:z.string().exactOptional()})`,
    ],
    [
      'a property whose definition refers back to the root',
      {
        title: 'Search',
        type: 'object',
        properties: { filter: { $ref: '#/$defs/Filter' } },
        $defs: { Filter: { type: 'object', properties: { back: { $ref: '#' } } } },
      },
      {
        exportType: false,
        paramIn: 'query',
        properties: { filter: { contentType: 'application/json' } },
      },
      `import * as z from 'zod'

const FilterSchema = z.object({get back(){return SearchSchema.exactOptional()}})

export const SearchSchema = z.object({filter:z.preprocess((val,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},FilterSchema).exactOptional()})`,
    ],
    [
      'a root that refers to itself',
      { title: 'Node', type: 'object', properties: { next: { $ref: '#' } } },
      { exportType: false, paramIn: 'query', contentType: 'application/json' },
      `import * as z from 'zod'

export const NodeSchema = z.preprocess((val,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},z.object({get next(){return NodeSchema.exactOptional()}}))`,
    ],
  ])('%s keeps the untyped readers', (_, schema, options, expected) => {
    expect(schemaToZod(schema, options)).toBe(expected)
  })
})
