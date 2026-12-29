import { describe, expect, it } from 'vite-plus/test'

import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { schemaToEffect } from './index.js'

describe('schemaToEffect', () => {
  it('should drop a scalar default on an array schema', () => {
    const result = schemaToEffect(
      {
        title: 'Criteria',
        type: 'array',
        items: { type: 'string' },
        default: 'eval',
      },
      { exportType: false },
    )
    const expected = `import { Schema } from "effect"

export const CriteriaSchema = Schema.Array(Schema.String)`
    expect(result).toBe(expected)
  })

  it('should generate simple schema without definitions', () => {
    const result = schemaToEffect({
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    })
    const expected = `import { Schema } from "effect"

export const Schema_ = Schema.Struct({name:Schema.String,age:Schema.optionalKey(Schema.Number)})

export type Schema_ = typeof Schema_.Type`
    expect(result).toBe(expected)
  })

  it('should generate schema with title', () => {
    const result = schemaToEffect({
      title: 'User',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import { Schema } from "effect"

export const UserSchema = Schema.Struct({name:Schema.optionalKey(Schema.String)})

export type User = typeof UserSchema.Type`
    expect(result).toBe(expected)
  })

  it('should generate schema with self-referencing types', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

export type Node = {readonly children?: readonly Node[]}

export const NodeSchema: Schema.Schema<Node> = Schema.Struct({children:Schema.optionalKey(Schema.Array(Schema.suspend(() => NodeSchema)))})`
    expect(result).toBe(expected)
  })

  it('should generate schema with multiple definitions', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const CSchema = Schema.String

const BSchema = Schema.Struct({c:Schema.optionalKey(CSchema)})

export const ASchema = Schema.Struct({b:Schema.optionalKey(BSchema)})

export type A = typeof ASchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with $defs instead of definitions', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const AddressSchema = Schema.Struct({street:Schema.optionalKey(Schema.String)})

export const UserSchema = Schema.Struct({address:Schema.optionalKey(AddressSchema)})

export type User = typeof UserSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with direct self reference', () => {
    const result = schemaToEffect({
      title: 'Schema',
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: { $ref: '#' },
        },
      },
    })
    const expected = `import { Schema } from "effect"

export type Schema_ = {readonly children?: readonly Schema_[]}

export const Schema_: Schema.Schema<Schema_> = Schema.Struct({children:Schema.optionalKey(Schema.Array(Schema.suspend(() => Schema_)))})`
    expect(result).toBe(expected)
  })

  it('should handle schema with oneOf', () => {
    const result = schemaToEffect({
      title: 'Union',
      type: 'object',
      properties: {
        value: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const UnionSchema = Schema.Struct({value:Schema.optionalKey(Schema.Union([Schema.String,Schema.Number]))})

export type Union = typeof UnionSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with allOf', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

export const AllOfSchema = Schema.Struct({value:Schema.optionalKey(Schema.Struct({...Schema.Struct({name:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({age:Schema.optionalKey(Schema.Number)}).fields}))})

export type AllOf = typeof AllOfSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with enum', () => {
    const result = schemaToEffect({
      title: 'Enum',
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive'],
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const EnumSchema = Schema.Struct({status:Schema.optionalKey(Schema.Literals(["active","inactive"]))})

export type Enum = typeof EnumSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with const', () => {
    const result = schemaToEffect({
      title: 'Const',
      type: 'object',
      properties: {
        type: {
          const: 'user',
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const ConstSchema = Schema.Struct({type:Schema.optionalKey(Schema.Literal("user"))})

export type Const = typeof ConstSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with format', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

export const FormatSchema = Schema.Struct({email:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/))),uuid:Schema.optionalKey(Schema.String.check(Schema.isUUID()))})

export type Format = typeof FormatSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with pattern', () => {
    const result = schemaToEffect({
      title: 'Pattern',
      type: 'object',
      properties: {
        phone: {
          type: 'string',
          pattern: '^d+$',
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const PatternSchema = Schema.Struct({phone:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^d+$/)))})

export type Pattern = typeof PatternSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with minimum/maximum', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

export const MinMaxSchema = Schema.Struct({age:Schema.optionalKey(Schema.Number.check(Schema.isGreaterThanOrEqualTo(0),Schema.isLessThanOrEqualTo(120)))})

export type MinMax = typeof MinMaxSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with minLength/maxLength', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

export const LengthSchema = Schema.Struct({name:Schema.optionalKey(Schema.String.check(Schema.isMinCodePoints(1),Schema.isMaxCodePoints(100)))})

export type Length = typeof LengthSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with required properties', () => {
    const result = schemaToEffect({
      title: 'Required',
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name', 'age'],
    })
    const expected = `import { Schema } from "effect"

export const RequiredSchema = Schema.Struct({name:Schema.String,age:Schema.Number})

export type RequiredType = typeof RequiredSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with additionalProperties', () => {
    const result = schemaToEffect({
      title: 'Additional',
      type: 'object',
      additionalProperties: { type: 'string' },
    })
    const expected = `import { Schema } from "effect"

export const AdditionalSchema = Schema.Record(Schema.String,Schema.String)

export type Additional = typeof AdditionalSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with integer type', () => {
    const result = schemaToEffect({
      title: 'Int',
      type: 'object',
      properties: {
        count: { type: 'integer' },
        score: { type: 'integer', minimum: 0, maximum: 100 },
      },
      required: ['count', 'score'],
    })
    const expected = `import { Schema } from "effect"

export const IntSchema = Schema.Struct({count:Schema.Number.check(Schema.isInt()),score:Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(0),Schema.isLessThanOrEqualTo(100))})

export type Int = typeof IntSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle schema with array', () => {
    const result = schemaToEffect({
      title: 'Arr',
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const ArrSchema = Schema.Struct({items:Schema.optionalKey(Schema.Array(Schema.String))})

export type Arr = typeof ArrSchema.Type`
    expect(result).toBe(expected)
  })

  it('should omit type export when exportType is false', () => {
    const result = schemaToEffect(
      {
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      { exportType: false },
    )
    const expected = `import { Schema } from "effect"

export const Schema_ = Schema.Struct({name:Schema.optionalKey(Schema.String)})`
    expect(result).toBe(expected)
  })

  it('should handle allOf with default value', () => {
    const result = schemaToEffect({
      title: 'WithDefault',
      type: 'object',
      properties: {
        status: {
          allOf: [{ type: 'string' }, { default: 'active' }],
        },
      },
    })
    const expected = `import { Effect, Schema } from "effect"

export const WithDefaultSchema = Schema.Struct({status:Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("active")))})

export type WithDefault = typeof WithDefaultSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle allOf with nullable and default', () => {
    const result = schemaToEffect({
      title: 'NullDefault',
      type: 'object',
      properties: {
        value: {
          allOf: [{ type: 'string' }, { default: 'x' }, { type: 'null' }],
        },
      },
    })
    const expected = `import { Effect, Schema } from "effect"

export const NullDefaultSchema = Schema.Struct({value:Schema.NullOr(Schema.String).pipe(Schema.withDecodingDefault(Effect.succeed("x")))})

export type NullDefault = typeof NullDefaultSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle anyOf combinator', () => {
    const result = schemaToEffect({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { Schema } from "effect"

export const AnyOfSchema = Schema.Struct({value:Schema.optionalKey(Schema.Union([Schema.String,Schema.Number]))})

export type AnyOf = typeof AnyOfSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems/maxItems', () => {
    const result = schemaToEffect({
      title: 'Arr',
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
      },
      required: ['tags'],
    })
    const expected = `import { Schema } from "effect"

export const ArrSchema = Schema.Struct({tags:Schema.Array(Schema.String).check(Schema.isMinLength(1),Schema.isMaxLength(10))})

export type Arr = typeof ArrSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle array with fixed length', () => {
    const result = schemaToEffect({
      title: 'Fixed',
      type: 'object',
      properties: {
        pair: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      },
      required: ['pair'],
    })
    const expected = `import { Schema } from "effect"

export const FixedSchema = Schema.Struct({pair:Schema.Array(Schema.Number).check(Schema.isBetweenLength(3,3))})

export type Fixed = typeof FixedSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle nullable type', () => {
    const result = schemaToEffect({
      title: 'Null',
      type: 'object',
      properties: {
        value: { type: 'string', nullable: true },
      },
      required: ['value'],
    })
    const expected = `import { Schema } from "effect"

export const NullSchema = Schema.Struct({value:Schema.NullOr(Schema.String)})

export type Null = typeof NullSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle default value', () => {
    const result = schemaToEffect({
      title: 'Def',
      type: 'object',
      properties: {
        enabled: { type: 'boolean', default: true },
      },
    })
    const expected = `import { Effect, Schema } from "effect"

export const DefSchema = Schema.Struct({enabled:Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(true)))})

export type Def = typeof DefSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle date type', () => {
    const result = schemaToEffect({
      title: 'D',
      type: 'date',
    })
    const expected = `import { Schema } from "effect"

export const DSchema = Schema.Date

export type D = typeof DSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle null type', () => {
    const result = schemaToEffect({
      title: 'N',
      type: 'null',
    })
    const expected = `import { Schema } from "effect"

export const NSchema = Schema.Null

export type N = typeof NSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle object type without properties', () => {
    const result = schemaToEffect({
      title: 'Empty',
      type: 'object',
    })
    const expected = `import { Schema } from "effect"

export const EmptySchema = Schema.Record(Schema.String,Schema.Unknown)

export type Empty = typeof EmptySchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with oneOf type', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const StatusSchema = Schema.Union([Schema.String,Schema.Number])

export const RootSchema = Schema.Struct({status:Schema.optionalKey(StatusSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with anyOf type', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const ValueSchema = Schema.Union([Schema.Boolean,Schema.String])

export const RootSchema = Schema.Struct({value:Schema.optionalKey(ValueSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with allOf type', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const CombinedSchema = Schema.Struct({...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({b:Schema.optionalKey(Schema.Number)}).fields})

export const RootSchema = Schema.Struct({data:Schema.optionalKey(CombinedSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with const value', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Version: { const: 'v1' },
      },
      properties: {
        version: { $ref: '#/definitions/Version' },
      },
    })
    const expected = `import { Schema } from "effect"

const VersionSchema = Schema.Literal("v1")

export const RootSchema = Schema.Struct({version:Schema.optionalKey(VersionSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with enum', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Color: { enum: ['red', 'green', 'blue'] },
      },
      properties: {
        color: { $ref: '#/definitions/Color' },
      },
    })
    const expected = `import { Schema } from "effect"

const ColorSchema = Schema.Literals(["red","green","blue"])

export const RootSchema = Schema.Struct({color:Schema.optionalKey(ColorSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with single enum', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        SingleVal: { enum: ['only'] },
      },
      properties: {
        val: { $ref: '#/definitions/SingleVal' },
      },
    })
    const expected = `import { Schema } from "effect"

const SingleValSchema = Schema.Literal("only")

export const RootSchema = Schema.Struct({val:Schema.optionalKey(SingleValSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with array type', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Tags: { type: 'array', items: { type: 'string' } },
      },
      properties: {
        tags: { $ref: '#/definitions/Tags' },
      },
    })
    const expected = `import { Schema } from "effect"

const TagsSchema = Schema.Array(Schema.String)

export const RootSchema = Schema.Struct({tags:Schema.optionalKey(TagsSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with date type', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Timestamp: { type: 'date' },
      },
      properties: {
        ts: { $ref: '#/definitions/Timestamp' },
      },
    })
    const expected = `import { Schema } from "effect"

const TimestampSchema = Schema.Date

export const RootSchema = Schema.Struct({ts:Schema.optionalKey(TimestampSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with null type', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Nothing: { type: 'null' },
      },
      properties: {
        n: { $ref: '#/definitions/Nothing' },
      },
    })
    const expected = `import { Schema } from "effect"

const NothingSchema = Schema.Null

export const RootSchema = Schema.Struct({n:Schema.optionalKey(NothingSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with boolean type', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Flag: { type: 'boolean' },
      },
      properties: {
        flag: { $ref: '#/definitions/Flag' },
      },
    })
    const expected = `import { Schema } from "effect"

const FlagSchema = Schema.Boolean

export const RootSchema = Schema.Struct({flag:Schema.optionalKey(FlagSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with integer type', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Count: { type: 'integer' },
      },
      properties: {
        count: { $ref: '#/definitions/Count' },
      },
    })
    const expected = `import { Schema } from "effect"

const CountSchema = Schema.Number.check(Schema.isInt())

export const RootSchema = Schema.Struct({count:Schema.optionalKey(CountSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with additionalProperties boolean true', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Loose: { type: 'object', additionalProperties: true },
      },
      properties: {
        l: { $ref: '#/definitions/Loose' },
      },
    })
    const expected = `import { Schema } from "effect"

const LooseSchema = Schema.Record(Schema.String,Schema.Unknown)

export const RootSchema = Schema.Struct({l:Schema.optionalKey(LooseSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with additionalProperties schema', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Dict: { type: 'object', additionalProperties: { type: 'number' } },
      },
      properties: {
        d: { $ref: '#/definitions/Dict' },
      },
    })
    const expected = `import { Schema } from "effect"

const DictSchema = Schema.Record(Schema.String,Schema.Number)

export const RootSchema = Schema.Struct({d:Schema.optionalKey(DictSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with not keyword', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Neg: { not: { type: 'string' } },
      },
      properties: {
        neg: { $ref: '#/definitions/Neg' },
      },
    })
    const expected = `import { Schema } from "effect"

const NegSchema = Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'string'))

export const RootSchema = Schema.Struct({neg:Schema.optionalKey(NegSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with key escaping', () => {
    const result = schemaToEffect({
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
    const expected = `import { Schema } from "effect"

const SpecialSchema = Schema.Struct({"x-value":Schema.String,normal:Schema.optionalKey(Schema.Number)})

export const RootSchema = Schema.Struct({data:Schema.optionalKey(SpecialSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true with properties', () => {
    const result = schemaToEffect({
      title: 'Loose',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
      required: ['name'],
      additionalProperties: true,
    })
    const expected = `import { Schema } from "effect"

export const LooseSchema = Schema.StructWithRest(Schema.Struct({name:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)])

export type Loose = typeof LooseSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true boolean without properties', () => {
    const result = schemaToEffect({
      title: 'AnyObj',
      type: 'object',
      additionalProperties: true,
    })
    const expected = `import { Schema } from "effect"

export const AnyObjSchema = Schema.Record(Schema.String,Schema.Unknown)

export type AnyObj = typeof AnyObjSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle special key escaping in properties', () => {
    const result = schemaToEffect({
      title: 'Special',
      type: 'object',
      properties: {
        'x-value': { type: 'string' },
      },
      required: ['x-value'],
    })
    const expected = `import { Schema } from "effect"

export const SpecialSchema = Schema.Struct({"x-value":Schema.String})

export type Special = typeof SpecialSchema.Type`
    expect(result).toBe(expected)
  })

  it('should handle definitions with $ref using #/ prefix', () => {
    const result = schemaToEffect({
      title: 'Root',
      type: 'object',
      definitions: {
        Inner: { type: 'string' },
        Wrapper: {
          type: 'object',
          properties: {
            inner: { $ref: '#/definitions/Inner' },
          },
        },
      },
      properties: {
        wrap: { $ref: '#/definitions/Wrapper' },
      },
    })
    const expected = `import { Schema } from "effect"

const InnerSchema = Schema.String

const WrapperSchema = Schema.Struct({inner:Schema.optionalKey(InnerSchema)})

export const RootSchema = Schema.Struct({wrap:Schema.optionalKey(WrapperSchema)})

export type Root = typeof RootSchema.Type`
    expect(result).toBe(expected)
  })

  describe('self-reference and complex schemas', () => {
    it('should handle direct self-reference ($ref: "#")', () => {
      const result = schemaToEffect({
        title: 'Tree',
        type: 'object',
        properties: {
          children: { type: 'array', items: { $ref: '#' } },
        },
      })
      const expected = `import { Schema } from "effect"

export type Tree = {readonly children?: readonly Tree[]}

export const TreeSchema: Schema.Schema<Tree> = Schema.Struct({children:Schema.optionalKey(Schema.Array(Schema.suspend(() => TreeSchema)))})`
      expect(result).toBe(expected)
    })

    it('should handle root name in definitions', () => {
      const result = schemaToEffect(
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
      const expected = `import { Schema } from "effect"

type Node = {readonly value: string; readonly next?: Node}

export const NodeSchema: Schema.Schema<Node> = Schema.Struct({value:Schema.String,next:Schema.optionalKey(Schema.suspend(() => NodeSchema))})`
      expect(result).toBe(expected)
    })

    it('should handle empty schema', () => {
      const result = schemaToEffect({}, { exportType: false })
      expect(result).toBe(
        `import { Schema } from "effect"\n\nexport const Schema_ = Schema.Unknown`,
      )
    })

    it('should handle Schema title conflict', () => {
      const result = schemaToEffect({ title: 'Schema', type: 'string' }, { exportType: false })
      expect(result).toBe(`import { Schema } from "effect"\n\nexport const Schema_ = Schema.String`)
    })
  })

  describe('x-brand', () => {
    it('should generate branded properties in object', () => {
      const result = schemaToEffect({
        title: 'User',
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', 'x-brand': 'UserId' },
          name: { type: 'string' },
        },
        required: ['id', 'name'],
      })
      const expected = `import { Schema } from "effect"

export const UserSchema = Schema.Struct({id:Schema.String.check(Schema.isUUID()).pipe(Schema.brand("UserId")),name:Schema.String})

export type User = typeof UserSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded number with constraints', () => {
      const result = schemaToEffect({
        title: 'Product',
        type: 'object',
        properties: {
          price: { type: 'number', minimum: 0, 'x-brand': 'Price' },
          quantity: { type: 'integer', minimum: 0, 'x-brand': 'Quantity' },
        },
        required: ['price', 'quantity'],
      })
      const expected = `import { Schema } from "effect"

export const ProductSchema = Schema.Struct({price:Schema.Number.check(Schema.isGreaterThanOrEqualTo(0)).pipe(Schema.brand("Price")),quantity:Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(0)).pipe(Schema.brand("Quantity"))})

export type Product = typeof ProductSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded array', () => {
      const result = schemaToEffect({
        title: 'TagList',
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 10,
        'x-brand': 'Tags',
      })
      const expected = `import { Schema } from "effect"

export const TagListSchema = Schema.Array(Schema.String).check(Schema.isMinLength(1),Schema.isMaxLength(10)).pipe(Schema.brand("Tags"))

export type TagList = typeof TagListSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded string with email format', () => {
      const result = schemaToEffect({
        title: 'Email',
        type: 'string',
        format: 'email',
        'x-brand': 'Email',
      })
      const expected = `import { Schema } from "effect"

export const EmailSchema = Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/)).pipe(Schema.brand("Email"))

export type Email = typeof EmailSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded nullable string', () => {
      const result = schemaToEffect({
        title: 'NullableId',
        type: 'object',
        properties: {
          id: { type: 'string', nullable: true, 'x-brand': 'NullableId' },
        },
        required: ['id'],
      })
      const expected = `import { Schema } from "effect"

export const NullableIdSchema = Schema.Struct({id:Schema.NullOr(Schema.String).pipe(Schema.brand("NullableId"))})

export type NullableId = typeof NullableIdSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded string with default', () => {
      const result = schemaToEffect({
        title: 'Config',
        type: 'object',
        properties: {
          role: { type: 'string', default: 'user', 'x-brand': 'Role' },
        },
        required: ['role'],
      })
      const expected = `import { Effect, Schema } from "effect"

export const ConfigSchema = Schema.Struct({role:Schema.String.pipe(Schema.brand("Role")).pipe(Schema.withDecodingDefault(Effect.succeed("user")))})

export type Config = typeof ConfigSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded string with minLength/maxLength', () => {
      const result = schemaToEffect({
        title: 'Username',
        type: 'string',
        minLength: 3,
        maxLength: 20,
        'x-brand': 'Username',
      })
      const expected = `import { Schema } from "effect"

export const UsernameSchema = Schema.String.check(Schema.isMinCodePoints(3),Schema.isMaxCodePoints(20)).pipe(Schema.brand("Username"))

export type Username = typeof UsernameSchema.Type`
      expect(result).toBe(expected)
    })

    it('should generate branded boolean', () => {
      const result = schemaToEffect({
        title: 'Flag',
        type: 'boolean',
        'x-brand': 'Flag',
      })
      const expected = `import { Schema } from "effect"

export const FlagSchema = Schema.Boolean.pipe(Schema.brand("Flag"))

export type Flag = typeof FlagSchema.Type`
      expect(result).toBe(expected)
    })

    it('should not add brand when x-brand is absent', () => {
      const result = schemaToEffect({
        title: 'Plain',
        type: 'string',
      })
      const expected = `import { Schema } from "effect"

export const PlainSchema = Schema.String

export type Plain = typeof PlainSchema.Type`
      expect(result).toBe(expected)
    })

    it('should use Type export for schemas with brand', () => {
      const result = schemaToEffect({
        title: 'Id',
        type: 'string',
        'x-brand': 'Id',
      })
      const expected = `import { Schema } from "effect"

export const IdSchema = Schema.String.pipe(Schema.brand("Id"))

export type Id = typeof IdSchema.Type`
      expect(result).toBe(expected)
    })
  })
})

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
      `import { Schema } from "effect"

const ReservedSchema = Schema.Literal("root")

export const NameSchema = Schema.String.check(Schema.makeFilter((input) => !Schema.is(ReservedSchema)(input)))`,
    ],
    // The root is read when a value is checked, as it is still being declared here.
    [
      { title: 'Name', type: 'string', not: { $ref: '#' } },
      `import { Schema } from "effect"

type Name = unknown

export const NameSchema: Schema.Schema<Name> = Schema.String.check(Schema.makeFilter((input) => !Schema.is(Schema.suspend(() => NameSchema))(input)))`,
    ],
  ])('schemaToEffect(%o)', (schema, expected) => {
    expect(schemaToEffect(schema, { exportType: false })).toBe(expected)
  })
})

describe('#292: an enum member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToEffect(
      { title: 'Query', type: 'object', properties: { level: { enum: ['1', 1, 2] } } },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member',
      'import { Schema, SchemaTransformation } from "effect"',
    ])
  })
})

describe('#409: a union member no wire text reads as', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToEffect(
      {
        title: 'Query',
        type: 'object',
        properties: { level: { anyOf: [{ const: '1' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"',
      'import { Schema, SchemaTransformation } from "effect"',
    ])
  })
})

describe('#423: a union member no wire text reads as, past a member of another kind', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToEffect(
      {
        title: 'Query',
        type: 'object',
        properties: { flag: { anyOf: [{ type: 'boolean' }, { const: 1 }] } },
      },
      { paramIn: 'query', exportType: false },
    )
    expect(result.split('\n\n').slice(0, 2)).toStrictEqual([
      '// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member',
      'import { Schema, SchemaTransformation } from "effect"',
    ])
  })
})

describe('#421: a union member no wire text reads as, past a $ref member', () => {
  it('is named in a comment above the import', () => {
    const result = schemaToEffect(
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
      'import { Schema, SchemaTransformation } from "effect"',
    ])
  })
})

describe('a module is its comments, its import, what the root reads, the root and its type', () => {
  it.concurrent.each<[JSONSchema, GenerateOptions | undefined, string]>([
    [
      { type: 'string' },
      undefined,
      `import { Schema } from "effect"

export const Schema_ = Schema.String

export type Schema_ = typeof Schema_.Type`,
    ],
    // The import names each module the code reads: `Effect` backs a decoding default.
    [
      { type: 'string', default: 'a' },
      { exportType: false },
      `import { Effect, Schema } from "effect"

export const Schema_ = Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("a")))`,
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
      `import { Schema } from "effect"

const AnimalSchema = Schema.String

export const ZooSchema = Schema.Struct({animal:AnimalSchema})`,
    ],
  ])('schemaToEffect(%o, %o)', (schema, options, expected) => {
    expect(schemaToEffect(schema, options)).toBe(expected)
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
    expect(schemaToEffect({ title, ...wrapper }, { exportType: false })).toBe(
      `import { Schema } from "effect"

const ${definition} = Schema.String

export const ${root} = Schema.Struct({order:${definition}})`,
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
      `import { Schema, SchemaTransformation } from "effect"

const OrderSchemaSchema = Schema.String

export const OrderSchema = Schema.Struct({list:Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]),encode:(output)=>output})),Schema.decodeTo(Schema.Array(OrderSchemaSchema)))})`,
    ],
    [
      'of a property read as JSON',
      { title: 'Order', ...wrapper },
      {
        exportType: false,
        paramIn: 'query',
        properties: { order: { contentType: 'application/json' } },
      },
      `import { Effect, Schema, SchemaIssue, SchemaTransformation } from "effect"

const OrderSchemaSchema = Schema.String

export const OrderSchema = Schema.Struct({order:((s)=>Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return Effect.succeed(input);try{return Effect.succeed(globalThis.JSON.parse(input))}catch{return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))}},encode:(output)=>Effect.succeed(output)})),Schema.decodeTo(s)) as Schema.Codec<typeof s.Type,typeof s.Encoded,typeof s.DecodingServices,typeof s.EncodingServices>)(OrderSchemaSchema)})`,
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
      `import { Schema } from "effect"

type NodeSchema = readonly (Node | NodeSchema)[]

const NodeSchemaSchema: Schema.Schema<NodeSchema> = Schema.Array(Schema.Union([Schema.suspend(() => NodeSchema),Schema.suspend(() => NodeSchemaSchema)]))

export type Node = {readonly first: NodeSchema}

export const NodeSchema: Schema.Schema<Node> = Schema.Struct({first:NodeSchemaSchema})`,
    ],
  ])('a reference %s reads it', (_, schema, options, expected) => {
    expect(schemaToEffect(schema, options)).toBe(expected)
  })
})

describe('a root without a title that a definition refers to', () => {
  it('is declared once, as its type is', () => {
    expect(
      schemaToEffect({
        type: 'object',
        properties: { child: { $ref: '#/$defs/Branch' } },
        required: ['child'],
        $defs: { Branch: { type: 'array', items: { $ref: '#' } } },
      }),
    ).toBe(`import { Schema } from "effect"

type Branch = readonly Schema_[]

const BranchSchema: Schema.Schema<Branch> = Schema.Array(Schema.suspend(() => Schema_))

export type Schema_ = {readonly child: Branch}

export const Schema_: Schema.Schema<Schema_> = Schema.Struct({child:BranchSchema})`)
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
      `import { Effect, Schema, SchemaIssue, SchemaTransformation } from "effect"

const CountSchema = Schema.Number.check(Schema.isInt())

const NameSchema = Schema.String

export const FilterSchema = ((s)=>Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return Effect.succeed(input);try{return Effect.succeed(globalThis.JSON.parse(input))}catch{return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))}},encode:(output)=>Effect.succeed(output)})),Schema.decodeTo(s)) as Schema.Codec<typeof s.Type,typeof s.Encoded,typeof s.DecodingServices,typeof s.EncodingServices>)(Schema.Struct({name:Schema.optionalKey(NameSchema),count:Schema.optionalKey(CountSchema)}))`,
    ],
    [
      'the definition a root that is a reference names',
      { title: 'Word', $ref: '#/$defs/Name', $defs: { Name: { type: 'string' } } },
      `import { Effect, Schema, SchemaIssue, SchemaTransformation } from "effect"

const NameSchema = Schema.String

export const WordSchema = ((s)=>Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return Effect.succeed(input);try{return Effect.succeed(globalThis.JSON.parse(input))}catch{return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))}},encode:(output)=>Effect.succeed(output)})),Schema.decodeTo(s)) as Schema.Codec<typeof s.Type,typeof s.Encoded,typeof s.DecodingServices,typeof s.EncodingServices>)(NameSchema)`,
    ],
  ])('%s', (_, schema, expected) => {
    expect(schemaToEffect(schema, options)).toBe(expected)
  })
})
