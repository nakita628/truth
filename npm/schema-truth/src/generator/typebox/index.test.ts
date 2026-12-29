import { describe, expect, it } from 'vite-plus/test'

import type { TypeboxGenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { schemaToTypebox } from './index.js'

describe('schemaToTypebox', () => {
  it('should drop a scalar default on an array schema', () => {
    const result = schemaToTypebox(
      {
        title: 'Criteria',
        type: 'array',
        items: { type: 'string' },
        default: 'eval',
      },
      { exportType: false },
    )
    const expected = `import { Type, type Static } from 'typebox'

export const CriteriaSchema = Type.Array(Type.String())`
    expect(result).toBe(expected)
  })

  it('should emit Type.Null for a null const and the keyword for a composite const', () => {
    expect(schemaToTypebox({ title: 'C', const: null }, { exportType: false })).toBe(
      `import { Type, type Static } from 'typebox'

export const CSchema = Type.Null()`,
    )
    expect(
      schemaToTypebox({ title: 'D', const: { nested: { value: 42 } } }, { exportType: false }),
    ).toBe(
      `import { Type, type Static } from 'typebox'

export const DSchema = Type.Unsafe<{"nested":{"value":42}}>({const:{"nested":{"value":42}}})`,
    )
  })

  it('should generate simple schema without definitions', () => {
    const result = schemaToTypebox({
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const Schema = Type.Object({name:Type.String(),age:Type.Optional(Type.Number())})

export type Schema = Static<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should generate schema with title', () => {
    const result = schemaToTypebox({
      title: 'User',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const UserSchema = Type.Object({name:Type.Optional(Type.String())})

export type User = Static<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with enum', () => {
    const result = schemaToTypebox({
      title: 'Enum',
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['active', 'inactive'],
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const EnumSchema = Type.Object({status:Type.Optional(Type.Union([Type.Literal("active"),Type.Literal("inactive")]))})

export type Enum = Static<typeof EnumSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with const', () => {
    const result = schemaToTypebox({
      title: 'Const',
      type: 'object',
      properties: {
        type: {
          const: 'user',
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const ConstSchema = Type.Object({type:Type.Optional(Type.Literal("user"))})

export type Const = Static<typeof ConstSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minimum/maximum', () => {
    const result = schemaToTypebox({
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
    const expected = `import { Type, type Static } from 'typebox'

export const MinMaxSchema = Type.Object({age:Type.Optional(Type.Number({minimum:0,maximum:120}))})

export type MinMax = Static<typeof MinMaxSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with minLength/maxLength', () => {
    const result = schemaToTypebox({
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
    const expected = `import { Type, type Static } from 'typebox'

export const LengthSchema = Type.Object({name:Type.Optional(Type.String({minLength:1,maxLength:100}))})

export type Length = Static<typeof LengthSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with required properties', () => {
    const result = schemaToTypebox({
      title: 'Required',
      type: 'object',
      properties: {
        name: { type: 'string' },
        age: { type: 'number' },
      },
      required: ['name', 'age'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const RequiredSchema = Type.Object({name:Type.String(),age:Type.Number()})

export type RequiredType = Static<typeof RequiredSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with integer type', () => {
    const result = schemaToTypebox({
      title: 'Int',
      type: 'object',
      properties: {
        count: { type: 'integer' },
        score: { type: 'integer', minimum: 0, maximum: 100 },
      },
      required: ['count', 'score'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const IntSchema = Type.Object({count:Type.Integer(),score:Type.Integer({minimum:0,maximum:100})})

export type Int = Static<typeof IntSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with array', () => {
    const result = schemaToTypebox({
      title: 'Array',
      type: 'object',
      properties: {
        items: {
          type: 'array',
          items: { type: 'string' },
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const ArraySchema = Type.Object({items:Type.Optional(Type.Array(Type.String()))})

export type ArrayType = Static<typeof ArraySchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with oneOf', () => {
    const result = schemaToTypebox({
      title: 'Union',
      type: 'object',
      properties: {
        value: {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const UnionSchema = Type.Object({value:Type.Optional(Type.Union([Type.String(),Type.Number()]))})

export type Union = Static<typeof UnionSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with allOf', () => {
    const result = schemaToTypebox({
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
    const expected = `import { Type, type Static } from 'typebox'

export const AllOfSchema = Type.Object({value:Type.Optional(Type.Intersect([Type.Object({name:Type.Optional(Type.String())}),Type.Object({age:Type.Optional(Type.Number())})]))})

export type AllOf = Static<typeof AllOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with additionalProperties', () => {
    const result = schemaToTypebox({
      title: 'Additional',
      type: 'object',
      additionalProperties: { type: 'string' },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const AdditionalSchema = Type.Record(Type.String(),Type.String())

export type Additional = Static<typeof AdditionalSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with format', () => {
    const result = schemaToTypebox({
      title: 'Format',
      type: 'object',
      properties: {
        email: {
          type: 'string',
          format: 'email',
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const FormatSchema = Type.Object({email:Type.Optional(Type.String({format:"email"}))})

export type Format = Static<typeof FormatSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with pattern', () => {
    const result = schemaToTypebox({
      title: 'Pattern',
      type: 'object',
      properties: {
        phone: {
          type: 'string',
          pattern: '^\\d+$',
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const PatternSchema = Type.Object({phone:Type.Optional(Type.String({pattern:"^\\\\d+$"}))})

export type Pattern = Static<typeof PatternSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with nullable', () => {
    const result = schemaToTypebox({
      title: 'Nullable',
      type: 'object',
      properties: {
        name: { type: 'string', nullable: true },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const NullableSchema = Type.Object({name:Type.Optional(Type.Union([Type.String(),Type.Null()]))})

export type Nullable = Static<typeof NullableSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with multiple definitions', () => {
    const result = schemaToTypebox({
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
    const expected = `import { Type, type Static } from 'typebox'

const BSchema = Type.Object({name:Type.Optional(Type.String())})

export const ASchema = Type.Object({b:Type.Optional(BSchema)})

export type A = Static<typeof ASchema>`
    expect(result).toBe(expected)
  })

  it('should omit type export when exportType is false', () => {
    const result = schemaToTypebox(
      {
        type: 'object',
        properties: {
          name: { type: 'string' },
        },
      },
      { exportType: false },
    )
    const expected = `import { Type, type Static } from 'typebox'

export const Schema = Type.Object({name:Type.Optional(Type.String())})`
    expect(result).toBe(expected)
  })

  it('should handle allOf with default value', () => {
    const result = schemaToTypebox({
      title: 'WithDefault',
      type: 'object',
      properties: {
        status: {
          allOf: [{ type: 'string' }, { default: 'active' }],
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const WithDefaultSchema = Type.Object({status:Type.Optional(Type.Intersect([Type.String()],{default:"active"}))})

export type WithDefault = Static<typeof WithDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle allOf with nullable and default', () => {
    const result = schemaToTypebox({
      title: 'NullDefault',
      type: 'object',
      properties: {
        value: {
          allOf: [{ type: 'string' }, { default: 'x' }, { type: 'null' }],
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const NullDefaultSchema = Type.Object({value:Type.Optional(Type.Union([Type.Intersect([Type.String()],{default:"x"}),Type.Null()]))})

export type NullDefault = Static<typeof NullDefaultSchema>`
    expect(result).toBe(expected)
  })

  it('should handle anyOf combinator', () => {
    const result = schemaToTypebox({
      title: 'AnyOf',
      type: 'object',
      properties: {
        value: {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const AnyOfSchema = Type.Object({value:Type.Optional(Type.Union([Type.String(),Type.Number()]))})

export type AnyOf = Static<typeof AnyOfSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with minItems/maxItems', () => {
    const result = schemaToTypebox({
      title: 'Arr',
      type: 'object',
      properties: {
        tags: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
      },
      required: ['tags'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const ArrSchema = Type.Object({tags:Type.Array(Type.String(),{minItems:1,maxItems:10})})

export type Arr = Static<typeof ArrSchema>`
    expect(result).toBe(expected)
  })

  it('should handle array with fixed length', () => {
    const result = schemaToTypebox({
      title: 'Fixed',
      type: 'object',
      properties: {
        pair: { type: 'array', items: { type: 'number' }, minItems: 3, maxItems: 3 },
      },
      required: ['pair'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const FixedSchema = Type.Object({pair:Type.Array(Type.Number(),{minItems:3,maxItems:3})})

export type Fixed = Static<typeof FixedSchema>`
    expect(result).toBe(expected)
  })

  it('should handle default value', () => {
    const result = schemaToTypebox({
      title: 'Def',
      type: 'object',
      properties: {
        enabled: { type: 'boolean', default: true },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const DefSchema = Type.Object({enabled:Type.Optional(Type.Boolean({default:true}))})

export type Def = Static<typeof DefSchema>`
    expect(result).toBe(expected)
  })

  it('should handle date type', () => {
    const result = schemaToTypebox({
      title: 'D',
      type: 'date',
    })
    const expected = `import { Codec, Type, type Static } from 'typebox'

export const DSchema = Codec(Type.String()).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString())

export type D = Static<typeof DSchema>`
    expect(result).toBe(expected)
  })

  it('should handle null type', () => {
    const result = schemaToTypebox({
      title: 'N',
      type: 'null',
    })
    const expected = `import { Type, type Static } from 'typebox'

export const NSchema = Type.Null()

export type N = Static<typeof NSchema>`
    expect(result).toBe(expected)
  })

  it('should handle schema with $defs', () => {
    const result = schemaToTypebox({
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
    const expected = `import { Type, type Static } from 'typebox'

const AddressSchema = Type.Object({street:Type.Optional(Type.String())})

export const UserSchema = Type.Object({address:Type.Optional(AddressSchema)})

export type User = Static<typeof UserSchema>`
    expect(result).toBe(expected)
  })

  it('should handle strictObject (additionalProperties: false)', () => {
    const result = schemaToTypebox({
      type: 'object',
      properties: { test: { type: 'string' } },
      required: ['test'],
      additionalProperties: false,
    })
    const expected = `import { Type, type Static } from 'typebox'

export const Schema = Type.Object({test:Type.String()},{additionalProperties:false})

export type Schema = Static<typeof Schema>`
    expect(result).toBe(expected)
  })

  it('should handle object type without properties', () => {
    const result = schemaToTypebox({
      title: 'Empty',
      type: 'object',
    })
    const expected = `import { Type, type Static } from 'typebox'

export const EmptySchema = Type.Object({})

export type Empty = Static<typeof EmptySchema>`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true with properties', () => {
    const result = schemaToTypebox({
      title: 'Loose',
      type: 'object',
      properties: {
        name: { type: 'string' },
      },
      required: ['name'],
      additionalProperties: true,
    })
    const expected = `import { Type, type Static } from 'typebox'

export const LooseSchema = Type.Object({name:Type.String()})

export type Loose = Static<typeof LooseSchema>`
    expect(result).toBe(expected)
  })

  it('should handle additionalProperties: true boolean without properties', () => {
    const result = schemaToTypebox({
      title: 'AnyObj',
      type: 'object',
      additionalProperties: true,
    })
    const expected = `import { Type, type Static } from 'typebox'

export const AnyObjSchema = Type.Record(Type.String(),Type.Any())

export type AnyObj = Static<typeof AnyObjSchema>`
    expect(result).toBe(expected)
  })

  it('should handle special key escaping', () => {
    const result = schemaToTypebox({
      title: 'Special',
      type: 'object',
      properties: {
        'x-value': { type: 'string' },
      },
      required: ['x-value'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const SpecialSchema = Type.Object({"x-value":Type.String()})

export type Special = Static<typeof SpecialSchema>`
    expect(result).toBe(expected)
  })

  it('should handle default string value', () => {
    const result = schemaToTypebox({
      title: 'Def',
      type: 'object',
      properties: {
        label: { type: 'string', default: 'untitled' },
      },
    })
    const expected = `import { Type, type Static } from 'typebox'

export const DefSchema = Type.Object({label:Type.Optional(Type.String({default:"untitled"}))})

export type Def = Static<typeof DefSchema>`
    expect(result).toBe(expected)
  })

  it('should handle nullable type', () => {
    const result = schemaToTypebox({
      title: 'Null',
      type: 'object',
      properties: {
        value: { type: 'string', nullable: true },
      },
      required: ['value'],
    })
    const expected = `import { Type, type Static } from 'typebox'

export const NullSchema = Type.Object({value:Type.Union([Type.String(),Type.Null()])})

export type Null = Static<typeof NullSchema>`
    expect(result).toBe(expected)
  })

  describe('readonly option', () => {
    it('should generate readonly object schema', () => {
      const result = schemaToTypebox(
        {
          title: 'User',
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const UserSchema = Type.Readonly(Type.Object({name:Type.String()}))`,
      )
    })

    it('should generate readonly array in object', () => {
      const result = schemaToTypebox(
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
        `import { Type, type Static } from 'typebox'\n\nexport const ListSchema = Type.Readonly(Type.Object({items:Type.Readonly(Type.Array(Type.String()))}))`,
      )
    })

    it('should not affect primitive types', () => {
      const result = schemaToTypebox(
        { title: 'Name', type: 'string' },
        { readonly: true, exportType: false },
      )
      expect(result).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const NameSchema = Type.String()`,
      )
    })
  })

  describe('ref option', () => {
    it('puts ref on Type.String options', () => {
      expect(schemaToTypebox({ type: 'string' }, { exportType: false, ref: 'X' })).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const Schema = Type.String({ref:"X"})`,
      )
    })

    // The boolean schemas as a root (#682): `false` carries the ref as `true` does, and a
    // `false` the root holds carries none.
    it.each([
      [false, 'Type.Never({ref:"X"})'],
      [true, 'Type.Any({ref:"X"})'],
      [
        { type: 'object', properties: { a: false } },
        'Type.Object({a:Type.Optional(Type.Never())},{ref:"X"})',
      ],
    ] as const)('puts ref on the root of %j', (schema, expression) => {
      expect(
        schemaToTypebox(schema as unknown as JSONSchema, { exportType: false, ref: 'X' }),
      ).toBe(`import { Type, type Static } from 'typebox'\n\nexport const Schema = ${expression}`)
    })

    it('puts ref first on Type.String when other options are present', () => {
      expect(
        schemaToTypebox(
          { title: 'Name', type: 'string', minLength: 1 },
          { exportType: false, ref: 'Name' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const NameSchema = Type.String({ref:"Name",minLength:1})`,
      )
    })

    it('puts ref in the same Type.Object options as description', () => {
      expect(
        schemaToTypebox(
          { type: 'object', properties: { a: { type: 'string' } }, description: 'd' },
          { exportType: false, ref: 'X' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const Schema = Type.Object({a:Type.Optional(Type.String())},{ref:"X",description:"d"})`,
      )
    })

    it('keeps ref on the inner Type.Object, not on Type.Readonly from x-readonly', () => {
      expect(
        schemaToTypebox(
          { type: 'object', properties: { a: { type: 'string' } }, 'x-readonly': true },
          { exportType: false, openapi: true, ref: 'X' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const Schema = Type.Readonly(Type.Object({a:Type.Optional(Type.String())},{ref:"X"}))`,
      )
    })

    it('keeps ref on the inner Type.Object, not on Type.Readonly from the readonly option', () => {
      expect(
        schemaToTypebox(
          {
            title: 'Pet',
            type: 'object',
            properties: { name: { type: 'string' } },
            required: ['name'],
          },
          { exportType: false, readonly: true, ref: 'Pet' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const PetSchema = Type.Readonly(Type.Object({name:Type.String()},{ref:"Pet"}))`,
      )
    })

    it('puts ref on the Type.String inside Codec, not on Codec', () => {
      expect(
        schemaToTypebox(
          { title: 'Name', type: 'string', 'x-trim': true },
          { exportType: false, ref: 'Name' },
        ),
      ).toBe(
        `import { Codec, Type, type Static } from 'typebox'\n\nexport const NameSchema = Codec(Type.String({ref:"Name"})).Decode((value: string) => value.trim()).Encode((value: string) => value)`,
      )
    })

    it('puts ref on the Type.String inside a date Codec', () => {
      expect(schemaToTypebox({ title: 'D', type: 'date' }, { exportType: false, ref: 'D' })).toBe(
        `import { Codec, Type, type Static } from 'typebox'\n\nexport const DSchema = Codec(Type.String({ref:"D"})).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString())`,
      )
    })

    it('puts ref as the third argument of Type.Cyclic, not on members', () => {
      expect(
        schemaToTypebox(
          {
            title: 'Node',
            type: 'object',
            properties: { next: { $ref: '#' } },
          },
          { exportType: false, ref: 'Node' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const NodeSchema = Type.Cyclic({\nNodeSchema: Type.Object({next:Type.Optional(Type.Ref('NodeSchema'))})\n},'NodeSchema',{ref:"Node"})`,
      )
    })

    it('does not put the host ref on named $defs members', () => {
      expect(
        schemaToTypebox(
          {
            title: 'User',
            type: 'object',
            $defs: {
              Address: {
                type: 'object',
                properties: { street: { type: 'string' } },
              },
            },
            properties: { address: { $ref: '#/$defs/Address' } },
          },
          { exportType: false, ref: 'User' },
        ),
      ).toBe(
        `import { Type, type Static } from 'typebox'\n\nconst AddressSchema = Type.Object({street:Type.Optional(Type.String())})\n\nexport const UserSchema = Type.Object({address:Type.Optional(AddressSchema)},{ref:"User"})`,
      )
    })

    it("omitting ref is today's output", () => {
      expect(schemaToTypebox({ type: 'string' }, { exportType: false })).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const Schema = Type.String()`,
      )
    })
  })

  describe('self-reference and complex schemas', () => {
    it('should handle empty schema', () => {
      const result = schemaToTypebox({}, { exportType: false })
      expect(result).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const Schema = Type.Any()`,
      )
    })

    it('should handle root name in definitions', () => {
      const result = schemaToTypebox(
        {
          title: 'Node',
          type: 'object',
          definitions: {
            Node: {
              type: 'object',
              properties: {
                value: { type: 'string' },
              },
              required: ['value'],
            },
          },
        },
        { exportType: false },
      )
      expect(result).toBe(
        `import { Type, type Static } from 'typebox'\n\nexport const NodeSchema = Type.Object({value:Type.String()})`,
      )
    })
  })
})

describe('a default the definitions make invalid (#166 review)', () => {
  it('keeps a required key required when its default is dropped', () => {
    const code = schemaToTypebox({
      title: 'Root',
      type: 'object',
      properties: {
        p: {
          type: 'object',
          properties: { count: { $ref: '#/$defs/Count' } },
          default: { count: 'x' },
        },
      },
      required: ['p'],
      $defs: { Count: { type: 'integer' } },
    })
    expect(code).toBe(`import { Type, type Static } from 'typebox'

const CountSchema = Type.Integer()

export const RootSchema = Type.Object({p:Type.Object({count:Type.Optional(CountSchema)})})

export type Root = Static<typeof RootSchema>`)
  })
})

describe('a module is its comments, its import, what the root reads, the root and its type', () => {
  it.concurrent.each<[JSONSchema, TypeboxGenerateOptions | undefined, string]>([
    [
      { type: 'string' },
      undefined,
      `import { Type, type Static } from 'typebox'

export const Schema = Type.String()

export type Schema = Static<typeof Schema>`,
    ],
    [
      {
        title: 'Zoo',
        type: 'object',
        properties: { animal: { $ref: '#/$defs/Animal' } },
        required: ['animal'],
        $defs: { Animal: { type: 'string' } },
      },
      { exportType: false },
      `import { Type, type Static } from 'typebox'

const AnimalSchema = Type.String()

export const ZooSchema = Type.Object({animal:AnimalSchema})`,
    ],
    // A cycle is one `Type.Cyclic` map, the root's expression: nothing is declared ahead of it.
    [
      { title: 'Node', type: 'object', properties: { next: { $ref: '#' } } },
      { exportType: false, ref: 'Node' },
      `import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic({
NodeSchema: Type.Object({next:Type.Optional(Type.Ref('NodeSchema'))})
},'NodeSchema',{ref:"Node"})`,
    ],
    [
      { title: 'Odd', type: 'object', not: { type: 'string' } },
      { exportType: false },
      `import { Type, type Static } from 'typebox'

export const OddSchema = Type.Object({},{not:Type.String()})`,
    ],
    // `Codec` is imported when the code calls it: a wire value read from its text.
    [
      { type: 'integer' },
      { exportType: false, paramIn: 'query' },
      `import { Codec, Type, type Static } from 'typebox'

export const Schema = Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))`,
    ],
    // A `not` that the text of a parameter cannot be held to is said above the module. A schema
    // no value matches has one too, and `Type.Never()` holds the text to it (#824).
    [
      { type: 'integer', not: { const: 0 } },
      { exportType: false, paramIn: 'query' },
      `// FIXME: JSON Schema \`not\` is enforced on a string parameter only; TypeBox checks the text of any other parameter, not the value read from it

import { Codec, Type, type Static } from 'typebox'

export const Schema = Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))`,
    ],
    [
      { not: {} },
      { exportType: false, paramIn: 'query' },
      `import { Type, type Static } from 'typebox'

export const Schema = Type.Never()`,
    ],
  ])('schemaToTypebox(%o, %o)', (schema, options, expected) => {
    expect(schemaToTypebox(schema, options)).toBe(expected)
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
    expect(schemaToTypebox({ title, ...wrapper }, { exportType: false })).toBe(
      `import { Type, type Static } from 'typebox'

const ${definition} = Type.String()

export const ${root} = Type.Object({order:${definition}})`,
    )
  })

  it.concurrent.each<[string, JSONSchema, TypeboxGenerateOptions | undefined, string]>([
    [
      'in a list',
      {
        title: 'Order',
        type: 'object',
        properties: { list: { type: 'array', items: { $ref: '#/$defs/Order' } } },
        required: ['list'],
        $defs: { Order: { type: 'string' } },
      },
      { exportType: false, paramIn: 'query' },
      `import { Type, type Static } from 'typebox'

const OrderSchemaSchema = Type.String()

export const OrderSchema = Type.Object({list:Type.Array(OrderSchemaSchema)})`,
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
      `import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic({
NodeSchemaSchema: Type.Array(Type.Union([Type.Ref('NodeSchema'),Type.Ref('NodeSchemaSchema')])),
NodeSchema: Type.Object({first:Type.Ref('NodeSchemaSchema')})
},'NodeSchema')

export type Node = Static<typeof NodeSchema>`,
    ],
  ])('a reference %s reads it', (_, schema, options, expected) => {
    expect(schemaToTypebox(schema, options)).toBe(expected)
  })
})

// The root is declared last, and `const` declarations are read in order: a definition that refers
// to the root read it before it was declared, and the module did not load.
describe('a definition that refers to the root', () => {
  const Animal = { type: 'object', properties: { color: { $ref: '#/$defs/Color' } } } as const
  const $defs = {
    Alias: { $ref: '#/$defs/Animal' },
    Animal,
    Color: { type: 'string' },
    Zoo: { type: 'array', items: { $ref: '#/$defs/Animal' } },
  } as const

  it.each<[string, JSONSchema]>([
    ['is a $ref to it', { title: 'Animal', $ref: '#/$defs/Animal', $defs }],
    ['is its title alone', { title: 'Animal', $defs }],
    ['says what it says', { title: 'Animal', ...Animal, $defs }],
  ])('is in one map with a root that %s', (_, schema) => {
    expect(schemaToTypebox(schema)).toBe(`import { Type, type Static } from 'typebox'

export const AnimalSchema = Type.Cyclic({
ColorSchema: Type.String(),
AliasSchema: Type.Ref('AnimalSchema'),
ZooSchema: Type.Array(Type.Ref('AnimalSchema')),
AnimalSchema: Type.Object({color:Type.Optional(Type.Ref('ColorSchema'))})
},'AnimalSchema')

export type Animal = Static<typeof AnimalSchema>`)
  })

  it('may name it as the whole document', () => {
    expect(
      schemaToTypebox(
        { title: 'Node', type: 'string', $defs: { List: { type: 'array', items: { $ref: '#' } } } },
        { exportType: false },
      ),
    ).toBe(`import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic({
ListSchema: Type.Array(Type.Ref('NodeSchema')),
NodeSchema: Type.String()
},'NodeSchema')`)
  })

  it.each<[string, JSONSchema, string]>([
    ['reads nothing of it', { type: 'string' }, 'Type.String()'],
    [
      'refers to it',
      { type: 'object', properties: { list: { $ref: '#/$defs/List' } } },
      "Type.Object({list:Type.Optional(Type.Ref('ListSchema'))})",
    ],
    ['is a $ref to it', { $ref: '#/$defs/List' }, "Type.Ref('ListSchema')"],
  ])('may name it as a component, which %s', (_, component, expected) => {
    expect(
      schemaToTypebox(
        {
          title: 'Node',
          ...component,
          $defs: { List: { type: 'array', items: { $ref: '#/components/schemas/Node' } } },
        },
        { exportType: false, openapi: true },
      ),
    ).toBe(`import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic({
ListSchema: Type.Array(Type.Ref('NodeSchema')),
NodeSchema: ${expected}
},'NodeSchema')`)
  })
})
