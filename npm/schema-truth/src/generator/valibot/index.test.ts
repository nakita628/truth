import { describe, expect, it } from 'vite-plus/test'

import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { schemaToValibot } from './index.js'

describe('schemaToValibot', () => {
  it('should drop a scalar default on an array schema', () => {
    const result = schemaToValibot(
      {
        title: 'Criteria',
        type: 'array',
        items: { type: 'string' },
        default: 'eval',
      },
      { exportType: false },
    )
    const expected = `import * as v from 'valibot'

export const CriteriaSchema = v.array(v.string())`
    expect(result).toBe(expected)
  })

  it('should generate simple schema without definitions', () => {
    const result = schemaToValibot({
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    })
    const expected = `import * as v from 'valibot'

export const Schema = v.object({name:v.string(),age:v.exactOptional(v.number())})

export type Schema = v.InferOutput<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with title', () => {
    const result = schemaToValibot({
      title: 'User',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import * as v from 'valibot'

export const UserSchema = v.object({name:v.exactOptional(v.string())})

export type User = v.InferOutput<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with self-referencing types', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

export type Node = {children?: Node[]}

export const NodeSchema: v.GenericSchema<unknown, Node> = v.object({children:v.exactOptional(v.array(v.lazy(() => NodeSchema)))})`
    expect(result).toBe(expected)
  })

  it('should generate schema with multiple definitions', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

const CSchema = v.string()

const BSchema = v.object({c:v.exactOptional(CSchema)})

export const ASchema = v.object({b:v.exactOptional(BSchema)})

export type A = v.InferOutput<typeof ASchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with $defs instead of definitions', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

const AddressSchema = v.object({street:v.exactOptional(v.string())})

export const UserSchema = v.object({address:v.exactOptional(AddressSchema)})

export type User = v.InferOutput<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with direct self reference', () => {
    const result = schemaToValibot({
      title: 'Schema',
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: { $ref: '#' },
        },
      },
    })
    const expected = `import * as v from 'valibot'

export type Schema = {children?: Schema[]}

export const Schema: v.GenericSchema<unknown, Schema> = v.object({children:v.exactOptional(v.array(v.lazy(() => Schema)))})`
    expect(result).toBe(expected)
  })

  it('should handle schema with oneOf', () => {
    const result = schemaToValibot({
      title: 'Union',
      type: 'object',
      properties: {
        value: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const UnionSchema = v.object({value:v.exactOptional(v.union([v.string(),v.number()]))})

export type Union = v.InferOutput<typeof UnionSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with allOf', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

export const AllOfSchema = v.object({value:v.exactOptional(v.intersect([v.object({name:v.exactOptional(v.string())}),v.object({age:v.exactOptional(v.number())})]))})

export type AllOf = v.InferOutput<typeof AllOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with enum', () => {
    const result = schemaToValibot({
      title: 'Enum',
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive'],
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const EnumSchema = v.object({status:v.exactOptional(v.picklist(["active","inactive"]))})

export type Enum = v.InferOutput<typeof EnumSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with const', () => {
    const result = schemaToValibot({
      title: 'Const',
      type: 'object',
      properties: {
        type: {
          const: 'user',
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const ConstSchema = v.object({type:v.exactOptional(v.literal("user"))})

export type Const = v.InferOutput<typeof ConstSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with format', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

export const FormatSchema = v.object({email:v.exactOptional(v.pipe(v.string(),v.email())),uuid:v.exactOptional(v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/)))})

export type Format = v.InferOutput<typeof FormatSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with pattern', () => {
    const result = schemaToValibot({
      title: 'Pattern',
      type: 'object',
      properties: {
        phone: {
          type: 'string',
          pattern: '^d+$',
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const PatternSchema = v.object({phone:v.exactOptional(v.pipe(v.string(),v.regex(/^d+$/)))})

export type Pattern = v.InferOutput<typeof PatternSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minimum/maximum', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

export const MinMaxSchema = v.object({age:v.exactOptional(v.pipe(v.number(),v.minValue(0),v.maxValue(120)))})

export type MinMax = v.InferOutput<typeof MinMaxSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minLength/maxLength', () => {
    const result = schemaToValibot({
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
    const expected = `import * as v from 'valibot'

export const LengthSchema = v.object({name:v.exactOptional(v.pipe(v.string(),v.minCodePoints(1),v.maxCodePoints(100)))})

export type Length = v.InferOutput<typeof LengthSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with required properties', () => {
    const result = schemaToValibot({
      title: 'Required',
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name', 'age'],
    })
    const expected = `import * as v from 'valibot'

export const RequiredSchema = v.object({name:v.string(),age:v.number()})

export type RequiredType = v.InferOutput<typeof RequiredSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with additionalProperties', () => {
    const result = schemaToValibot({
      title: 'Additional',
      type: 'object',
      additionalProperties: { type: 'string' },
    })
    const expected = `import * as v from 'valibot'

export const AdditionalSchema = v.record(v.string(),v.string())

export type Additional = v.InferOutput<typeof AdditionalSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with integer type', () => {
    const result = schemaToValibot({
      title: 'Int',
      type: 'object',
      properties: {
        count: { type: 'integer' },
        score: { type: 'integer', minimum: 0, maximum: 100 },
      },
      required: ['count', 'score'],
    })
    const expected = `import * as v from 'valibot'

export const IntSchema = v.object({count:v.pipe(v.number(),v.integer()),score:v.pipe(v.number(),v.integer(),v.minValue(0),v.maxValue(100))})

export type Int = v.InferOutput<typeof IntSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with array', () => {
    const result = schemaToValibot({
      title: 'Array',
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const ArraySchema = v.object({items:v.exactOptional(v.array(v.string()))})

export type ArrayType = v.InferOutput<typeof ArraySchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with strictObject', () => {
    const result = schemaToValibot({
      type: 'object',
      properties: { test: { type: 'string' } },
      required: ['test'],
      additionalProperties: false,
    })
    const expected = `import * as v from 'valibot'

export const Schema = v.strictObject({test:v.string()})

export type Schema = v.InferOutput<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with looseObject', () => {
    const result = schemaToValibot({
      type: 'object',
      properties: { test: { type: 'string' } },
      required: ['test'],
      additionalProperties: true,
    })
    const expected = `import * as v from 'valibot'

export const Schema = v.looseObject({test:v.string()})

export type Schema = v.InferOutput<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should omit type export when exportType is false', () => {
    const result = schemaToValibot(
      {
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      { exportType: false },
    )
    const expected = `import * as v from 'valibot'

export const Schema = v.object({name:v.exactOptional(v.string())})`
    expect(result).toBe(expected)
  })

  it('should handle allOf with default value', () => {
    const result = schemaToValibot({
      title: 'WithDefault',
      type: 'object',
      properties: {
        status: {
          allOf: [{ type: 'string' }, { default: 'active' }],
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const WithDefaultSchema = v.object({status:v.optional(v.string(),"active")})

export type WithDefault = v.InferOutput<typeof WithDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle allOf with nullable and default', () => {
    const result = schemaToValibot({
      title: 'NullDefault',
      type: 'object',
      properties: {
        value: {
          allOf: [{ type: 'string' }, { default: 'x' }, { type: 'null' }],
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const NullDefaultSchema = v.object({value:v.optional(v.nullable(v.string()),"x")})

export type NullDefault = v.InferOutput<typeof NullDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle anyOf combinator', () => {
    const result = schemaToValibot({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import * as v from 'valibot'

export const AnyOfSchema = v.object({value:v.exactOptional(v.union([v.string(),v.number()]))})

export type AnyOf = v.InferOutput<typeof AnyOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems/maxItems', () => {
    const result = schemaToValibot({
      title: 'Arr',
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
      },
      required: ['tags'],
    })
    const expected = `import * as v from 'valibot'

export const ArrSchema = v.object({tags:v.pipe(v.array(v.string()),v.minLength(1),v.maxLength(10))})

export type Arr = v.InferOutput<typeof ArrSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with fixed length', () => {
    const result = schemaToValibot({
      title: 'Fixed',
      type: 'object',
      properties: {
        pair: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      },
      required: ['pair'],
    })
    const expected = `import * as v from 'valibot'

export const FixedSchema = v.object({pair:v.pipe(v.array(v.number()),v.length(3))})

export type Fixed = v.InferOutput<typeof FixedSchema>`
    expect(result).toBe(expected)
  })

  it('should handle nullable type', () => {
    const result = schemaToValibot({
      title: 'Null',
      type: 'object',
      properties: {
        value: { type: 'string', nullable: true },
      },
      required: ['value'],
    })
    const expected = `import * as v from 'valibot'

export const NullSchema = v.object({value:v.nullable(v.string())})

export type Null = v.InferOutput<typeof NullSchema>`
    expect(result).toBe(expected)
  })

  it('should handle default value', () => {
    const result = schemaToValibot({
      title: 'Def',
      type: 'object',
      properties: {
        enabled: { type: 'boolean', default: true },
      },
    })
    const expected = `import * as v from 'valibot'

export const DefSchema = v.object({enabled:v.optional(v.boolean(),true)})

export type Def = v.InferOutput<typeof DefSchema>`
    expect(result).toBe(expected)
  })

  it('should handle date type', () => {
    const result = schemaToValibot({
      title: 'D',
      type: 'date',
    })
    const expected = `import * as v from 'valibot'

export const DSchema = v.date()

export type D = v.InferOutput<typeof DSchema>`
    expect(result).toBe(expected)
  })

  it('should handle null type', () => {
    const result = schemaToValibot({
      title: 'N',
      type: 'null',
    })
    const expected = `import * as v from 'valibot'

export const NSchema = v.null()

export type N = v.InferOutput<typeof NSchema>`
    expect(result).toBe(expected)
  })

  it('should handle object type without properties', () => {
    const result = schemaToValibot({
      title: 'Empty',
      type: 'object',
    })
    const expected = `import * as v from 'valibot'

export const EmptySchema = v.object({})

export type Empty = v.InferOutput<typeof EmptySchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with oneOf type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Status: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
      properties: {
        status: { $ref: '#/definitions/Status' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst StatusSchema = v.union([v.string(),v.number()])\n\nexport const RootSchema = v.object({status:v.exactOptional(StatusSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with anyOf type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Value: {
          anyOf: [{ type: 'boolean' }, { type: 'string' }],
        },
      },
      properties: {
        value: { $ref: '#/definitions/Value' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst ValueSchema = v.union([v.boolean(),v.string()])\n\nexport const RootSchema = v.object({value:v.exactOptional(ValueSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with allOf type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Combined: {
          allOf: [
            { type: 'object', properties: { a: { type: 'string' } } },
            { type: 'object', properties: { b: { type: 'number' } } },
          ],
        },
      },
      properties: {
        data: { $ref: '#/definitions/Combined' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst CombinedSchema = v.intersect([v.object({a:v.exactOptional(v.string())}),v.object({b:v.exactOptional(v.number())})])\n\nexport const RootSchema = v.object({data:v.exactOptional(CombinedSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with const value', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Version: { const: 'v1' },
      },
      properties: {
        version: { $ref: '#/definitions/Version' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst VersionSchema = v.literal("v1")\n\nexport const RootSchema = v.object({version:v.exactOptional(VersionSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with enum', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Color: { enum: ['red', 'green', 'blue'] },
      },
      properties: {
        color: { $ref: '#/definitions/Color' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst ColorSchema = v.picklist(["red","green","blue"])\n\nexport const RootSchema = v.object({color:v.exactOptional(ColorSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with single enum', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        SingleVal: { enum: ['only'] },
      },
      properties: {
        val: { $ref: '#/definitions/SingleVal' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst SingleValSchema = v.literal("only")\n\nexport const RootSchema = v.object({val:v.exactOptional(SingleValSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with array type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Tags: { type: 'array', items: { type: 'string' } },
      },
      properties: {
        tags: { $ref: '#/definitions/Tags' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst TagsSchema = v.array(v.string())\n\nexport const RootSchema = v.object({tags:v.exactOptional(TagsSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with date type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Timestamp: { type: 'date' },
      },
      properties: {
        ts: { $ref: '#/definitions/Timestamp' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst TimestampSchema = v.date()\n\nexport const RootSchema = v.object({ts:v.exactOptional(TimestampSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with null type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Nothing: { type: 'null' },
      },
      properties: {
        n: { $ref: '#/definitions/Nothing' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst NothingSchema = v.null()\n\nexport const RootSchema = v.object({n:v.exactOptional(NothingSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with boolean type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Flag: { type: 'boolean' },
      },
      properties: {
        flag: { $ref: '#/definitions/Flag' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst FlagSchema = v.boolean()\n\nexport const RootSchema = v.object({flag:v.exactOptional(FlagSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with integer type', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Count: { type: 'integer' },
      },
      properties: {
        count: { $ref: '#/definitions/Count' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst CountSchema = v.pipe(v.number(),v.integer())\n\nexport const RootSchema = v.object({count:v.exactOptional(CountSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with additionalProperties boolean true', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Loose: { type: 'object', additionalProperties: true },
      },
      properties: {
        l: { $ref: '#/definitions/Loose' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst LooseSchema = v.looseObject({})\n\nexport const RootSchema = v.object({l:v.exactOptional(LooseSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with additionalProperties schema', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Dict: { type: 'object', additionalProperties: { type: 'number' } },
      },
      properties: {
        d: { $ref: '#/definitions/Dict' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst DictSchema = v.record(v.string(),v.number())\n\nexport const RootSchema = v.object({d:v.exactOptional(DictSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with not keyword', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Neg: { not: { type: 'string' } },
      },
      properties: {
        neg: { $ref: '#/definitions/Neg' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst NegSchema = v.custom<unknown>((input) => typeof input !== 'string')\n\nexport const RootSchema = v.object({neg:v.exactOptional(NegSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  it('should handle definitions with key escaping', () => {
    const result = schemaToValibot({
      title: 'Root',
      type: 'object',
      definitions: {
        Special: {
          type: 'object',
          properties: {
            'x-value': { type: 'string' },
            normal: { type: 'number' },
          },
          required: ['x-value'],
        },
      },
      properties: {
        data: { $ref: '#/definitions/Special' },
      },
    })
    const expected = `import * as v from 'valibot'\n\nconst SpecialSchema = v.object({"x-value":v.string(),normal:v.exactOptional(v.number())})\n\nexport const RootSchema = v.object({data:v.exactOptional(SpecialSchema)})\n\nexport type Root = v.InferOutput<typeof RootSchema>`
    expect(result).toBe(expected)
  })

  describe('readonly option', () => {
    it('should generate readonly object schema', () => {
      const result = schemaToValibot(
        {
          title: 'User',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import * as v from 'valibot'\n\nexport const UserSchema = v.pipe(v.object({name:v.string()}),v.readonly())`,
      )
    })

    it('should generate readonly array in object', () => {
      const result = schemaToValibot(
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
        `import * as v from 'valibot'\n\nexport const ListSchema = v.pipe(v.object({items:v.pipe(v.array(v.string()),v.readonly())}),v.readonly())`,
      )
    })

    it('should not affect primitive types', () => {
      const result = schemaToValibot(
        { title: 'Name', type: 'string' },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(`import * as v from 'valibot'\n\nexport const NameSchema = v.string()`)
    })
  })

  describe('self-reference and circular schemas', () => {
    it('should handle direct self-reference ($ref: "#")', () => {
      const result = schemaToValibot({
        title: 'Tree',
        type: 'object',
        properties: {
          children: { type: 'array', items: { $ref: '#' } },
        },
      })
      const expected = `import * as v from 'valibot'

export type Tree = {children?: Tree[]}

export const TreeSchema: v.GenericSchema<unknown, Tree> = v.object({children:v.exactOptional(v.array(v.lazy(() => TreeSchema)))})`
      expect(result).toBe(expected)
    })

    it('should handle root name in definitions', () => {
      const result = schemaToValibot(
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
      const expected = `import * as v from 'valibot'

type Node = {value: string; next?: Node}

export const NodeSchema: v.GenericSchema<unknown, Node> = v.object({value:v.string(),next:v.exactOptional(v.lazy(() => NodeSchema))})`
      expect(result).toBe(expected)
    })

    it('should handle empty schema', () => {
      const result = schemaToValibot({}, { exportType: false })
      expect(result).toBe(`import * as v from 'valibot'\n\nexport const Schema = v.any()`)
    })

    it('should handle openapi option with title', () => {
      const result = schemaToValibot(
        {
          title: 'user-profile',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { openapi: true, exportType: false },
      )
      expect(result).toBe(
        `import * as v from 'valibot'\n\nexport const UserProfileSchema = v.object({name:v.string()})`,
      )
    })
  })

  describe('x-brand', () => {
    it('should generate branded properties in object', () => {
      const result = schemaToValibot({
        title: 'User',
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', 'x-brand': 'UserId' },
          name: { type: 'string' },
        },
        required: ['id', 'name'],
      })
      const expected = `import * as v from 'valibot'

export const UserSchema = v.object({id:v.pipe(v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/)),v.brand("UserId")),name:v.string()})

export type User = v.InferOutput<typeof UserSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded number with constraints', () => {
      const result = schemaToValibot({
        title: 'Product',
        type: 'object',
        properties: {
          price: { type: 'number', minimum: 0, 'x-brand': 'Price' },
          quantity: { type: 'integer', minimum: 0, 'x-brand': 'Quantity' },
        },
        required: ['price', 'quantity'],
      })
      const expected = `import * as v from 'valibot'

export const ProductSchema = v.object({price:v.pipe(v.pipe(v.number(),v.minValue(0)),v.brand("Price")),quantity:v.pipe(v.pipe(v.number(),v.integer(),v.minValue(0)),v.brand("Quantity"))})

export type Product = v.InferOutput<typeof ProductSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded array', () => {
      const result = schemaToValibot({
        title: 'TagList',
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 10,
        'x-brand': 'Tags',
      })
      const expected = `import * as v from 'valibot'

export const TagListSchema = v.pipe(v.pipe(v.array(v.string()),v.minLength(1),v.maxLength(10)),v.brand("Tags"))

export type TagList = v.InferOutput<typeof TagListSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with email format', () => {
      const result = schemaToValibot({
        title: 'Email',
        type: 'string',
        format: 'email',
        'x-brand': 'Email',
      })
      const expected = `import * as v from 'valibot'

export const EmailSchema = v.pipe(v.pipe(v.string(),v.email()),v.brand("Email"))

export type Email = v.InferOutput<typeof EmailSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded nullable string', () => {
      const result = schemaToValibot({
        title: 'NullableId',
        type: 'object',
        properties: {
          id: { type: 'string', nullable: true, 'x-brand': 'NullableId' },
        },
        required: ['id'],
      })
      const expected = `import * as v from 'valibot'

export const NullableIdSchema = v.object({id:v.pipe(v.nullable(v.string()),v.brand("NullableId"))})

export type NullableId = v.InferOutput<typeof NullableIdSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with default', () => {
      const result = schemaToValibot({
        title: 'Config',
        type: 'object',
        properties: {
          role: { type: 'string', default: 'user', 'x-brand': 'Role' },
        },
        required: ['role'],
      })
      const expected = `import * as v from 'valibot'

export const ConfigSchema = v.object({role:v.pipe(v.optional(v.string(),"user"),v.brand("Role"))})

export type Config = v.InferOutput<typeof ConfigSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded string with minLength/maxLength', () => {
      const result = schemaToValibot({
        title: 'Username',
        type: 'string',
        minLength: 3,
        maxLength: 20,
        'x-brand': 'Username',
      })
      const expected = `import * as v from 'valibot'

export const UsernameSchema = v.pipe(v.pipe(v.string(),v.minCodePoints(3),v.maxCodePoints(20)),v.brand("Username"))

export type Username = v.InferOutput<typeof UsernameSchema>`
      expect(result).toBe(expected)
    })

    it('should generate branded boolean', () => {
      const result = schemaToValibot({
        title: 'Flag',
        type: 'boolean',
        'x-brand': 'Flag',
      })
      const expected = `import * as v from 'valibot'

export const FlagSchema = v.pipe(v.boolean(),v.brand("Flag"))

export type Flag = v.InferOutput<typeof FlagSchema>`
      expect(result).toBe(expected)
    })

    it('should not add brand when x-brand is absent', () => {
      const result = schemaToValibot({
        title: 'Plain',
        type: 'string',
      })
      const expected = `import * as v from 'valibot'

export const PlainSchema = v.string()

export type Plain = v.InferOutput<typeof PlainSchema>`
      expect(result).toBe(expected)
    })
  })
})

describe('#292: an enum member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToValibot(
      { title: 'Query', type: 'object', properties: { level: { enum: ['1', 1, 2] } } },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member',
      "import * as v from 'valibot'",
    ])
  })
})

describe('#409: a union member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToValibot(
      {
        title: 'Query',
        type: 'object',
        properties: { level: { anyOf: [{ const: '1' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
      "import * as v from 'valibot'",
    ])
  })
})

describe('#423: a union member no wire text reads as, past a member of another kind', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToValibot(
      {
        title: 'Query',
        type: 'object',
        properties: { flag: { anyOf: [{ type: 'boolean' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member',
      "import * as v from 'valibot'",
    ])
  })
})

describe('#421: a union member no wire text reads as, past a $ref member', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToValibot(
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
      "import * as v from 'valibot'",
    ])
  })
})

describe('a module is its comments, its import, what the root reads, the root and its type', () => {
  it.concurrent.each<[JSONSchema, GenerateOptions | undefined, string]>([
    [
      { type: 'string' },
      undefined,
      `import * as v from 'valibot'

export const Schema = v.string()

export type Schema = v.InferOutput<typeof Schema>`,
    ],
    // What the root reads is declared ahead of it, and the root is annotated.
    [
      {
        title: 'Zoo',
        type: 'object',
        properties: { animal: { $ref: '#/$defs/Animal' } },
        required: ['animal'],
        $defs: { Animal: { type: 'string' } },
      },
      { exportType: false },
      `import * as v from 'valibot'

const AnimalSchema = v.string()

export const ZooSchema = v.object({animal:AnimalSchema})`,
    ],
    [
      { type: 'string', 'x-transform': 'v.transform((value) => value.trim())' },
      { exportType: false, unsafeCodeExtensions: true },
      `// @generated-with-unsafe-code-extensions

import * as v from 'valibot'

export const Schema = v.pipe(v.string(),v.transform((value) => value.trim()))`,
    ],
  ])('schemaToValibot(%o, %o)', (schema, options, expected) => {
    expect(schemaToValibot(schema, options)).toBe(expected)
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
    expect(schemaToValibot({ title, ...wrapper }, { exportType: false })).toBe(
      `import * as v from 'valibot'

const ${definition} = v.string()

export const ${root} = v.object({order:${definition}})`,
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
      `import * as v from 'valibot'

const OrderSchemaSchema = v.string()

export const OrderSchema = v.object({list:v.pipe(v.unknown(),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(OrderSchemaSchema))})`,
    ],
    [
      'of a property read as JSON',
      { title: 'Order', ...wrapper },
      {
        exportType: false,
        paramIn: 'query',
        properties: { order: { contentType: 'application/json' } },
      },
      `import * as v from 'valibot'

const OrderSchemaSchema = v.string()

export const OrderSchema = v.object({order:((s)=>v.pipe(v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;if(typeof input!=='string')return input;try{return globalThis.JSON.parse(input)}catch{addIssue({message:'Invalid JSON'});return NEVER}}),s))(OrderSchemaSchema)})`,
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
      `import * as v from 'valibot'

type NodeSchema = (Node | NodeSchema)[]

const NodeSchemaSchema: v.GenericSchema<unknown, NodeSchema> = v.array(v.union([v.lazy(() => NodeSchema),v.lazy(() => NodeSchemaSchema)]))

export type Node = {first: NodeSchema}

export const NodeSchema: v.GenericSchema<unknown, Node> = v.object({first:NodeSchemaSchema})`,
    ],
  ])('a reference %s reads it', (_, schema, options, expected) => {
    expect(schemaToValibot(schema, options)).toBe(expected)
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
      `import * as v from 'valibot'

const CountSchema = v.pipe(v.number(),v.integer())

const NameSchema = v.string()

export const FilterSchema = ((s)=>v.pipe(v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;if(typeof input!=='string')return input;try{return globalThis.JSON.parse(input)}catch{addIssue({message:'Invalid JSON'});return NEVER}}),s))(v.object({name:v.exactOptional(NameSchema),count:v.exactOptional(CountSchema)}))`,
    ],
    [
      'the definition a root that is a reference names',
      { title: 'Word', $ref: '#/$defs/Name', $defs: { Name: { type: 'string' } } },
      `import * as v from 'valibot'

const NameSchema = v.string()

export const WordSchema = ((s)=>v.pipe(v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;if(typeof input!=='string')return input;try{return globalThis.JSON.parse(input)}catch{addIssue({message:'Invalid JSON'});return NEVER}}),s))(NameSchema)`,
    ],
  ])('%s', (_, schema, expected) => {
    expect(schemaToValibot(schema, options)).toBe(expected)
  })
})
