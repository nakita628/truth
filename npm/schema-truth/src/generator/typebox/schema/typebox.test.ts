import { describe, expect, it } from 'vite-plus/test'

import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { typebox } from './typebox.js'

describe('typebox', () => {
  describe('ref', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ $ref: '#/components/schemas/User' }, 'UserSchema'],
      [{ $ref: '#/components/schemas/UserProfile' }, 'UserProfileSchema'],
      [{ $ref: '#/definitions/Item' }, 'ItemSchema'],
      [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      [{ $ref: '#' }, "Type.Ref('Schema')"],
      [{ $ref: '' }, 'Type.Any()'],
      [
        {
          type: 'array',
          items: { $ref: '#/components/schemas/Tag' },
        },
        'Type.Array(TagSchema)',
      ],
      [
        { $ref: '#/components/schemas/User', nullable: true },
        'Type.Union([UserSchema,Type.Null()])',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('oneOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
        'Type.Union([Type.String(),Type.Number()])',
      ],
      [
        {
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'Type.Union([ASchema,BSchema])',
      ],
      [
        {
          oneOf: [{ type: 'string' }, { type: 'number' }],
          nullable: true,
        },
        'Type.Union([Type.Union([Type.String(),Type.Number()]),Type.Null()])',
      ],
      [{ oneOf: [] }, 'Type.Any()'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('anyOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        'Type.Union([Type.String(),Type.Number()])',
      ],
      [
        {
          anyOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        },
        'Type.Union([CatSchema,DogSchema])',
      ],
      [
        {
          anyOf: [{ type: 'string' }, { type: 'boolean' }],
          nullable: true,
        },
        'Type.Union([Type.Union([Type.String(),Type.Boolean()]),Type.Null()])',
      ],
      [{ anyOf: [] }, 'Type.Any()'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('allOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          allOf: [
            { $ref: '#/components/schemas/Base' },
            {
              type: 'object',
              properties: { name: { type: 'string' } },
              required: ['name'],
            },
          ],
        },
        'Type.Intersect([BaseSchema,Type.Object({name:Type.String()})])',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              properties: { a: { type: 'string' } },
              required: ['a'],
            },
            {
              type: 'object',
              properties: { b: { type: 'number' } },
              required: ['b'],
            },
          ],
        },
        'Type.Intersect([Type.Object({a:Type.String()}),Type.Object({b:Type.Number()})])',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              properties: { a: { type: 'string' } },
              required: ['a'],
            },
            {
              type: 'object',
              properties: { b: { type: 'string' } },
              required: ['b'],
            },
          ],
          nullable: true,
        },
        'Type.Union([Type.Intersect([Type.Object({a:Type.String()}),Type.Object({b:Type.String()})]),Type.Null()])',
      ],
      [{ allOf: [] }, 'Type.Any()'],
      [
        {
          allOf: [{ $ref: '#/components/schemas/A' }],
        },
        'ASchema',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('not (TypeBox checks the keyword on the value that was sent)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ not: { type: 'string' } }, 'Type.Any({not:Type.String()})'],
      [{ not: { type: 'integer' } }, 'Type.Any({not:Type.Integer()})'],
      [{ not: { type: 'boolean' } }, 'Type.Any({not:Type.Boolean()})'],
      [{ not: { type: 'number' } }, 'Type.Any({not:Type.Number()})'],
      [
        { not: { type: 'string' }, nullable: true },
        'Type.Union([Type.Any({not:Type.String()}),Type.Null()])',
      ],
      [
        { not: { type: 'string' }, type: ['null'] },
        'Type.Intersect([Type.Null(),Type.Unsafe<unknown>({not:Type.String()})])',
      ],
      // #15: a `type` beside `not` is generated with its own constraints.
      [
        { type: 'string', minLength: 1, not: { const: 'x' } },
        'Type.Intersect([Type.String({minLength:1}),Type.Unsafe<unknown>({not:Type.Literal("x")})])',
      ],
      [
        { type: ['string', 'null'], maxLength: 96, not: { enum: ['root'] } },
        'Type.Intersect([Type.Union([Type.String({maxLength:96}),Type.Null()]),Type.Unsafe<unknown>({not:Type.Literal("root")})])',
      ],
      [
        { type: 'integer', not: { const: 0 } },
        'Type.Intersect([Type.Integer(),Type.Unsafe<unknown>({not:Type.Literal(0)})])',
      ],
      [
        {
          not: { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
        },
        'Type.Any({not:Type.Object({a:Type.String()})})',
      ],
      [
        { not: { enum: ['admin', 'root'] } },
        'Type.Any({not:Type.Union([Type.Literal("admin"),Type.Literal("root")])})',
      ],
      [
        { type: 'object', properties: { a: {} }, not: { const: 1 }, 'x-not-message': 'no' },
        'Type.Object({a:Type.Optional(Type.Any())},{not:Type.Literal(1),errorMessage:{not:"no"}})',
      ],
      [
        { type: 'string', not: { const: 'a' }, 'x-not-message': 'no' },
        'Type.Intersect([Type.String(),Type.Unsafe<unknown>({not:Type.Literal("a"),errorMessage:{not:"no"}})])',
      ],
      [{ not: { note: 1 } } as JSONSchema, 'Type.Any()'],
      [
        { type: 'integer', not: { minimum: 3 } },
        'Type.Intersect([Type.Integer(),Type.Unsafe<unknown>({not:Type.Integer({minimum:3})})])',
      ],
      [
        { anyOf: [{ type: 'string' }, { type: 'integer' }], not: { const: 'a' } },
        'Type.Intersect([Type.Union([Type.String(),Type.Integer()]),Type.Unsafe<unknown>({not:Type.Literal("a")})])',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('const', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ const: 'fixed' }, 'Type.Literal("fixed")'],
      [{ const: 42 }, 'Type.Literal(42)'],
      [{ const: true }, 'Type.Literal(true)'],
      [{ const: 'fixed', nullable: true }, 'Type.Union([Type.Literal("fixed"),Type.Null()])'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('enum', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { enum: ['A', 'B', 'C'] },
        'Type.Union([Type.Literal("A"),Type.Literal("B"),Type.Literal("C")])',
      ],
      [
        { enum: ['A', 'B'], nullable: true },
        'Type.Union([Type.Union([Type.Literal("A"),Type.Literal("B")]),Type.Null()])',
      ],
      [{ enum: [1, 2, 3] }, 'Type.Union([Type.Literal(1),Type.Literal(2),Type.Literal(3)])'],
      [{ enum: [true, false] }, 'Type.Union([Type.Literal(true),Type.Literal(false)])'],
      [{ enum: ['only'] }, 'Type.Literal("only")'],
      [{ enum: [null] }, 'Type.Null()'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('string', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'string' }, 'Type.String()'],
      [{ type: 'string', nullable: true }, 'Type.Union([Type.String(),Type.Null()])'],
      [{ type: ['string', 'null'] }, 'Type.Union([Type.String(),Type.Null()])'],
      [{ type: 'string', format: 'email' }, 'Type.String({format:"email"})'],
      [{ type: 'string', format: 'uuid' }, 'Type.String({format:"uuid"})'],
      [{ type: 'string', format: 'uri' }, 'Type.String({format:"uri"})'],
      [{ type: 'string', format: 'ipv4' }, 'Type.String({format:"ipv4"})'],
      [{ type: 'string', format: 'ipv6' }, 'Type.String({format:"ipv6"})'],
      [{ type: 'string', format: 'date-time' }, 'Type.String({format:"date-time"})'],
      [{ type: 'string', format: 'date' }, 'Type.String({format:"date"})'],
      [{ type: 'string', format: 'time' }, 'Type.String({format:"time"})'],
      [{ type: 'string', minLength: 1 }, 'Type.String({minLength:1})'],
      [{ type: 'string', maxLength: 100 }, 'Type.String({maxLength:100})'],
      [{ type: 'string', minLength: 3, maxLength: 20 }, 'Type.String({minLength:3,maxLength:20})'],
      [{ type: 'string', minLength: 5, maxLength: 5 }, 'Type.String({minLength:5,maxLength:5})'],
      [{ type: 'string', pattern: '^\\w+$' }, 'Type.String({pattern:"^\\\\w+$"})'],
      [{ type: 'string', default: 'hello' }, 'Type.Optional(Type.String({default:"hello"}))'],
      [
        { type: 'string', default: 'hello', nullable: true },
        'Type.Optional(Type.Union([Type.String({default:"hello"}),Type.Null()]))',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('number', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'number' }, 'Type.Number()'],
      [{ type: 'number', nullable: true }, 'Type.Union([Type.Number(),Type.Null()])'],
      [{ type: ['number', 'null'] }, 'Type.Union([Type.Number(),Type.Null()])'],
      [{ type: 'number', minimum: 0 }, 'Type.Number({minimum:0})'],
      [{ type: 'number', maximum: 100 }, 'Type.Number({maximum:100})'],
      [{ type: 'number', minimum: 0, maximum: 100 }, 'Type.Number({minimum:0,maximum:100})'],
      [{ type: 'number', exclusiveMinimum: 0 }, 'Type.Number({exclusiveMinimum:0})'],
      [{ type: 'number', exclusiveMaximum: 100 }, 'Type.Number({exclusiveMaximum:100})'],
      [{ type: 'number', multipleOf: 2 }, 'Type.Number({multipleOf:2})'],
      [{ type: 'number', default: 42 }, 'Type.Optional(Type.Number({default:42}))'],
      [
        { type: 'number', default: 42, nullable: true },
        'Type.Optional(Type.Union([Type.Number({default:42}),Type.Null()]))',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('integer', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'integer' }, 'Type.Integer()'],
      [{ type: 'integer', nullable: true }, 'Type.Union([Type.Integer(),Type.Null()])'],
      [{ type: ['integer', 'null'] }, 'Type.Union([Type.Integer(),Type.Null()])'],
      [{ type: 'integer', minimum: 0 }, 'Type.Integer({minimum:0})'],
      [{ type: 'integer', maximum: 100 }, 'Type.Integer({maximum:100})'],
      [{ type: 'integer', exclusiveMinimum: 0 }, 'Type.Integer({exclusiveMinimum:0})'],
      [{ type: 'integer', exclusiveMaximum: 100 }, 'Type.Integer({exclusiveMaximum:100})'],
      [{ type: 'integer', multipleOf: 5 }, 'Type.Integer({multipleOf:5})'],
      [{ type: 'integer', default: 10 }, 'Type.Optional(Type.Integer({default:10}))'],
      [{ type: 'integer', format: 'bigint' }, 'Type.BigInt()'],
      [
        { type: 'integer', format: 'bigint', minimum: 0, maximum: 100 },
        'Type.BigInt({minimum:0,maximum:100})',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('boolean', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'boolean' }, 'Type.Boolean()'],
      [{ type: 'boolean', nullable: true }, 'Type.Union([Type.Boolean(),Type.Null()])'],
      [{ type: ['boolean', 'null'] }, 'Type.Union([Type.Boolean(),Type.Null()])'],
      [{ type: 'boolean', default: true }, 'Type.Optional(Type.Boolean({default:true}))'],
      [{ type: 'boolean', default: false }, 'Type.Optional(Type.Boolean({default:false}))'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('array', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'array', items: { type: 'string' } }, 'Type.Array(Type.String())'],
      [{ type: 'array', items: { type: 'number' } }, 'Type.Array(Type.Number())'],
      [{ type: 'array', items: { type: 'boolean' } }, 'Type.Array(Type.Boolean())'],
      [
        {
          type: 'array',
          items: { type: 'string' },
          nullable: true,
        },
        'Type.Union([Type.Array(Type.String()),Type.Null()])',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
        },
        'Type.Array(Type.String(),{minItems:1})',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          maxItems: 10,
        },
        'Type.Array(Type.String(),{maxItems:10})',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 10,
        },
        'Type.Array(Type.String(),{minItems:1,maxItems:10})',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 5,
          maxItems: 5,
        },
        'Type.Array(Type.String(),{minItems:5,maxItems:5})',
      ],
      [
        {
          type: 'array',
          items: { type: 'string', nullable: true },
        },
        'Type.Array(Type.Union([Type.String(),Type.Null()]))',
      ],
      [
        {
          type: 'array',
          items: {
            type: 'array',
            items: { type: 'number' },
          },
        },
        'Type.Array(Type.Array(Type.Number()))',
      ],
      [{ type: 'array' }, 'Type.Array(Type.Any())'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('object', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'object' }, 'Type.Object({})'],
      [{ type: 'object', nullable: true }, 'Type.Union([Type.Object({}),Type.Null()])'],
      [
        {
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        'Type.Object({name:Type.String()})',
      ],
      [
        {
          type: 'object',
          properties: { name: { type: 'string' } },
        },
        'Type.Object({name:Type.Optional(Type.String())})',
      ],
      [
        {
          type: 'object',
          properties: {
            name: { type: 'string' },
            age: { type: 'integer' },
          },
          required: ['name'],
        },
        'Type.Object({name:Type.String(),age:Type.Optional(Type.Integer())})',
      ],
      [
        {
          type: 'object',
          properties: { test: { type: 'string' } },
          required: ['test'],
          additionalProperties: false,
        },
        'Type.Object({test:Type.String()},{additionalProperties:false})',
      ],
      [
        {
          type: 'object',
          properties: { test: { type: 'string' } },
          required: ['test'],
          nullable: true,
        },
        'Type.Union([Type.Object({test:Type.String()}),Type.Null()])',
      ],
      [
        {
          type: 'object',
          properties: {
            kind: { const: 'A' },
          },
          required: ['kind'],
        },
        'Type.Object({kind:Type.Literal("A")})',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('date', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { type: 'date' },
        'Codec(Type.String()).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString())',
      ],
      [
        { type: 'date', nullable: true },
        'Type.Union([Codec(Type.String()).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString()),Type.Null()])',
      ],
      [
        { type: ['date', 'null'] },
        'Type.Union([Codec(Type.String()).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString()),Type.Null()])',
      ],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('null', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'null' }, 'Type.Null()'],
      [{ type: 'null', nullable: true }, 'Type.Null()'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('any (fallback)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{}, 'Type.Any()'],
      [{ nullable: true }, 'Type.Union([Type.Any(),Type.Null()])'],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('openapi', () => {
    describe('ref with openapi option', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/User' }, 'UserSchema'],
        [{ $ref: '#/components/schemas/user-profile' }, 'UserProfileSchema'],
        [{ $ref: '#/components/parameters/UserId' }, 'UserIdParamsSchema'],
        [{ $ref: '#/components/headers/X-Request-Id' }, 'XRequestIdHeaderSchema'],
        [{ $ref: '#/components/responses/NotFound' }, 'NotFoundResponse'],
        [{ $ref: '#/components/securitySchemes/Bearer' }, 'BearerSecurityScheme'],
        [{ $ref: '#/components/requestBodies/CreateUser' }, 'CreateUserRequestBody'],
        [{ type: 'array', items: { $ref: '#/components/schemas/Pet' } }, 'Type.Array(PetSchema)'],
        [{ $ref: '#/definitions/Address' }, 'AddressSchema'],
        [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      ])('typebox(%o, "Schema", false, { openapi: true }) → %s', (input, expected) => {
        expect(typebox(input, 'Schema', false, { openapi: true })).toBe(expected)
      })
    })

    describe('object with openapi refs', () => {
      it('should resolve $ref in object properties with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          type: 'object',
          properties: {
            pet: { $ref: '#/components/schemas/Pet' },
            owner: { $ref: '#/components/schemas/user-profile' },
          },
          required: ['pet'],
        }
        expect(typebox(schema, 'Schema', false, { openapi: true })).toBe(
          'Type.Object({pet:PetSchema,owner:Type.Optional(UserProfileSchema)})',
        )
      })
    })

    describe('combinators with openapi refs', () => {
      it('should resolve oneOf $refs with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        }
        expect(typebox(schema, 'Schema', false, { openapi: true })).toBe(
          'Type.Union([CatSchema,DogSchema])',
        )
      })
    })

    describe('openapi edge cases', () => {
      it.concurrent.each<[JSONSchema, string, string]>([
        // Self-reference: resolved name equals rootName
        [{ $ref: '#/components/schemas/User' }, 'UserSchema', "Type.Ref('UserSchema')"],
        // Nullable ref with openapi (double-wrapped: ref() wraps, then typebox() wraps again)
        [
          { $ref: '#/components/schemas/Pet', nullable: true },
          'TestSchema',
          'Type.Union([PetSchema,Type.Null()])',
        ],
        // allOf with openapi ref
        [{ allOf: [{ $ref: '#/components/schemas/Base' }] }, 'TestSchema', 'BaseSchema'],
        // anyOf with openapi ref and inline
        [
          { anyOf: [{ $ref: '#/components/schemas/A' }, { type: 'string' }] },
          'TestSchema',
          'Type.Union([ASchema,Type.String()])',
        ],
        // URL-encoded $ref with openapi
        [{ $ref: '#/components/schemas/My%20Schema' }, 'TestSchema', 'MySchemaSchema'],
      ])('typebox(%o, %s, false, { openapi: true }) → %s', (input, rootName, expected) => {
        expect(typebox(input, rootName, false, { openapi: true })).toBe(expected)
      })
    })
  })

  describe('ref edge cases (non-openapi)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      // Relative reference (#SomeRef)
      [{ $ref: '#SomeRef' }, 'SomeRefSchema'],
      // External file with fragment
      [{ $ref: 'other.json#/definitions/Foo' }, 'Type.Unknown()'],
      // HTTP URL reference with .json
      [{ $ref: 'https://example.com/schemas/User.json' }, 'User'],
      // HTTP URL without .json
      [{ $ref: 'https://example.com/schemas/User' }, 'User'],
      // Fallback to any (no # and no http)
      [{ $ref: 'relative/path' }, 'Type.Any()'],
      // Self reference #
      [{ $ref: '#' }, "Type.Ref('Schema')"],
    ])('typebox(%o) → %s', (input, expected) => {
      expect(typebox(input)).toBe(expected)
    })
  })

  describe('empty combinators', () => {
    it('should handle empty oneOf', () => {
      expect(typebox({ oneOf: [] })).toBe('Type.Any()')
    })

    it('should handle empty anyOf', () => {
      expect(typebox({ anyOf: [] })).toBe('Type.Any()')
    })
  })

  describe('wrap edge cases', () => {
    it('should handle nullable via type array with null', () => {
      expect(typebox({ type: ['string', 'null'] })).toBe('Type.Union([Type.String(),Type.Null()])')
    })
  })

  describe('ref option', () => {
    it('puts ref on Type.String', () => {
      expect(typebox({ type: 'string' }, 'Schema', false, { ref: 'X' })).toBe(
        'Type.String({ref:"X"})',
      )
    })

    it('puts ref on Type.Object alongside description', () => {
      expect(
        typebox(
          { type: 'object', properties: { a: { type: 'string' } }, description: 'd' },
          'Schema',
          false,
          { ref: 'X' },
        ),
      ).toBe('Type.Object({a:Type.Optional(Type.String())},{ref:"X",description:"d"})')
    })

    it('keeps ref on the inner Type.Object under Type.Readonly', () => {
      expect(
        typebox(
          { type: 'object', properties: { a: { type: 'string' } }, 'x-readonly': true },
          'Schema',
          false,
          { ref: 'X' },
        ),
      ).toBe('Type.Readonly(Type.Object({a:Type.Optional(Type.String())},{ref:"X"}))')
    })

    it('does not leak ref onto nested properties', () => {
      expect(
        typebox(
          {
            type: 'object',
            properties: { a: { type: 'string', minLength: 1 } },
            required: ['a'],
          },
          'Schema',
          false,
          { ref: 'X' },
        ),
      ).toBe('Type.Object({a:Type.String({minLength:1})},{ref:"X"})')
    })
  })

  describe('readonly option', () => {
    it('should wrap object with Type.Readonly()', () => {
      expect(
        typebox(
          { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
          'Schema',
          false,
          { readonly: true },
        ),
      ).toBe('Type.Readonly(Type.Object({name:Type.String()}))')
    })

    it('should wrap array with Type.Readonly()', () => {
      expect(
        typebox({ type: 'array', items: { type: 'string' } }, 'Schema', false, {
          readonly: true,
        }),
      ).toBe('Type.Readonly(Type.Array(Type.String()))')
    })

    it('should not wrap string', () => {
      expect(typebox({ type: 'string' }, 'Schema', false, { readonly: true })).toBe('Type.String()')
    })
  })

  describe('x-prefixItems-message', () => {
    it('emits errorMessage.prefixItems and errorMessage.items for ajv-errors compatibility', () => {
      expect(
        typebox({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'number' }],
          'x-prefixItems-message': 'bad tuple',
        }),
      ).toBe(
        'Type.Array(Type.Unknown(),{prefixItems:[Type.String(),Type.Number()],errorMessage:{prefixItems:"bad tuple",items:"bad tuple"}})',
      )
    })
  })

  describe('x-items-message', () => {
    it('emits errorMessage.items for ajv-errors compatibility', () => {
      expect(
        typebox({ type: 'array', items: { type: 'string' }, 'x-items-message': 'bad items' }),
      ).toBe('Type.Array(Type.String(),{errorMessage:{items:"bad items"}})')
    })

    it('coexists with other array errorMessage entries', () => {
      expect(
        typebox({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          'x-items-message': 'bad items',
          'x-minItems-message': 'too few',
        }),
      ).toBe(
        'Type.Array(Type.String(),{minItems:1,errorMessage:{minItems:"too few",items:"bad items"}})',
      )
    })
  })

  describe('x-implication-message', () => {
    it('takes precedence over x-anyOf-message', () => {
      expect(
        typebox({
          anyOf: [{ type: 'string' }, { type: 'number' }],
          'x-anyOf-message': 'any',
          'x-implication-message': 'implication failed',
        }),
      ).toBe('Type.Union([Type.String(),Type.Number()],{errorMessage:"implication failed"})')
    })
  })

  describe('x-length-message', () => {
    it('falls back for minItems when x-minItems-message absent', () => {
      expect(
        typebox({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          'x-length-message': 'bad length',
        }),
      ).toBe('Type.Array(Type.String(),{minItems:1,errorMessage:{minItems:"bad length"}})')
    })
  })

  describe('paramIn coercion', () => {
    it('query: number → Type.Transform decode Number', () => {
      expect(typebox({ type: 'number' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      )
    })

    it.concurrent.each<[JSONSchema, string]>([
      [
        { type: 'integer', minimum: 1, maximum: 100 },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1"),(value)=>globalThis.Number(value)<=100,()=>"must be <= 100")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'number', exclusiveMinimum: 0, exclusiveMaximum: 1 },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number"),(value)=>globalThis.Number(value)>0,()=>"must be > 0"),(value)=>globalThis.Number(value)<1,()=>"must be < 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', minimum: 0, exclusiveMinimum: true, 'x-minimum-message': 'unused' },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>0,()=>"must be > 0")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        {
          type: 'number',
          multipleOf: 0.5,
          'x-multipleOf-message': 'halves',
          'x-error-message': 'bad',
        },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$",errorMessage:"bad"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"bad"),(value)=>((number)=>(globalThis.Number.isInteger(number)&&(1/0.5)%1===0)||((remainder)=>globalThis.Math.min(globalThis.Math.abs(remainder),globalThis.Math.abs(remainder-0.5),globalThis.Math.abs(remainder+0.5))<1e-10)(number%0.5))(globalThis.Number(value)),()=>"halves")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', maximum: 9, 'x-error-message': 'bad' },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$",errorMessage:"bad"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"bad"),(value)=>globalThis.Number(value)<=9,()=>"bad")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
    ])('query: %o checks its bounds on the text → %s', (input, expected) => {
      expect(typebox(input, 'Schema', false, { paramIn: 'query' })).toBe(expected)
    })

    it.each([
      [
        { type: 'integer', format: 'int32' },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=-2147483648,()=>"must be >= -2147483648"),(value)=>globalThis.Number(value)<=2147483647,()=>"must be <= 2147483647")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'uint32', maximum: 10 },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=0,()=>"must be >= 0"),(value)=>globalThis.Number(value)<=10,()=>"must be <= 10")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        {
          type: 'integer',
          format: 'int32',
          exclusiveMinimum: 0,
          maximum: 100,
          'x-maximum-message': 'too big',
        },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>0,()=>"must be > 0"),(value)=>globalThis.Number(value)<=100,()=>"too big")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'number', format: 'float' },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number"),(value)=>globalThis.Number(value)>=-3.4028234663852886e38,()=>"must be >= -3.4028234663852886e38"),(value)=>globalThis.Number(value)<=3.4028234663852886e38,()=>"must be <= 3.4028234663852886e38")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'number', format: 'float32', 'x-error-message': 'bad' },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$",errorMessage:"bad"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"bad"),(value)=>globalThis.Number(value)>=-3.4028234663852886e38,()=>"bad"),(value)=>globalThis.Number(value)<=3.4028234663852886e38,()=>"bad")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'int32', 'x-error-message': '' },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=-2147483648,()=>"must be >= -2147483648"),(value)=>globalThis.Number(value)<=2147483647,()=>"must be <= 2147483647")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'number', format: 'double' },
        'Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)(?:\\\\.\\\\d+)?(?:[eE][+-]?\\\\d+)?$"}),(value)=>globalThis.Number.isFinite(globalThis.Number(value)),()=>"must be a finite number")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      ],
    ] as const)('query: %o checks the range of its format (#83) → %s', (input, expected) => {
      expect(typebox(input, 'Schema', false, { paramIn: 'query' })).toBe(expected)
    })

    it.each([
      [
        { type: 'integer', format: 'int64' },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?\\\\d+$"}),(value)=>globalThis.BigInt(value)>=-9223372036854775808n,()=>"must be >= -9223372036854775808"),(value)=>globalThis.BigInt(value)<=9223372036854775807n,()=>"must be <= 9223372036854775807")).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'uint64' },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?\\\\d+$"}),(value)=>globalThis.BigInt(value)>=0n,()=>"must be >= 0"),(value)=>globalThis.BigInt(value)<=18446744073709551615n,()=>"must be <= 18446744073709551615")).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'bigint' },
        'Codec(Type.String({pattern:"^-?\\\\d+$"})).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        {
          type: 'integer',
          format: 'int64',
          minimum: 0.5,
          maximum: 100,
          'x-maximum-message': 'too big',
        },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?\\\\d+$"}),(value)=>globalThis.BigInt(value)>=1n,()=>"must be >= 1"),(value)=>globalThis.BigInt(value)<=100n,()=>"too big")).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        {
          type: 'integer',
          format: 'bigint',
          exclusiveMinimum: 0,
          exclusiveMaximum: 1e21,
          multipleOf: 2.5,
        },
        'Codec(Type.Refine(Type.Refine(Type.Refine(Type.String({pattern:"^-?\\\\d+$"}),(value)=>globalThis.BigInt(value)>0n,()=>"must be > 0"),(value)=>globalThis.BigInt(value)<1000000000000000000000n,()=>"must be < 1000000000000000000000"),(value)=>globalThis.BigInt(value)%5n===0n,()=>"must be multiple of 5")).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'uint64', 'x-error-message': 'bad' },
        'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?\\\\d+$",errorMessage:"bad"}),(value)=>globalThis.BigInt(value)>=0n,()=>"bad"),(value)=>globalThis.BigInt(value)<=18446744073709551615n,()=>"bad")).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
      [
        { type: 'integer', format: 'bigint', examples: [1e21, 5] },
        'Codec(Type.String({examples:["1000000000000000000000","5"],pattern:"^-?\\\\d+$"})).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))',
      ],
    ] as const)(
      'query: %o decodes with BigInt and checks its range (#84) → %s',
      (input, expected) => {
        expect(typebox(input, 'Schema', false, { paramIn: 'query' })).toBe(expected)
      },
    )

    it('query: a wire value keeps its metadata and custom messages (#80)', () => {
      expect(
        typebox(
          {
            type: 'boolean',
            description: 'on or off',
            deprecated: true,
            'x-pattern-message': 'say yes or no',
            'x-error-message': 'bad flag',
          },
          'Schema',
          false,
          { paramIn: 'query' },
        ),
      ).toBe(
        'Codec(Type.String({description:"on or off",deprecated:true,pattern:"^(?:[Tt][Rr][Uu][Ee]|1|[Yy][Ee][Ss]|[Oo][Nn]|[Yy]|[Ee][Nn][Aa][Bb][Ll][Ee][Dd]|[Ff][Aa][Ll][Ss][Ee]|0|[Nn][Oo]|[Oo][Ff][Ff]|[Nn]|[Dd][Ii][Ss][Aa][Bb][Ll][Ee][Dd])$",errorMessage:{pattern:"say yes or no",_:"bad flag"}})).Decode((value)=>/^(?:true|1|yes|on|y|enabled)$/i.test(value)).Encode((value)=>value?\'true\':\'false\')',
      )
      expect(
        typebox({ type: 'integer', examples: [1], 'x-error-message': 'bad' }, 'Schema', false, {
          paramIn: 'path',
        }),
      ).toBe(
        'Codec(Type.Refine(Type.String({examples:["1"],pattern:"^-?(?:0|[1-9]\\\\d*)$",errorMessage:"bad"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"bad")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
      )
    })

    it("path: boolean → Type.Transform decode 'true'|'false'", () => {
      expect(typebox({ type: 'boolean' }, 'Schema', false, { paramIn: 'path' })).toBe(
        `Codec(Type.String({pattern:"^(?:[Tt][Rr][Uu][Ee]|1|[Yy][Ee][Ss]|[Oo][Nn]|[Yy]|[Ee][Nn][Aa][Bb][Ll][Ee][Dd]|[Ff][Aa][Ll][Ss][Ee]|0|[Nn][Oo]|[Oo][Ff][Ff]|[Nn]|[Dd][Ii][Ss][Aa][Bb][Ll][Ee][Dd])$"})).Decode((value)=>/^(?:true|1|yes|on|y|enabled)$/i.test(value)).Encode((value)=>value?'true':'false')`,
      )
    })

    it('query: date → Type.Transform decode new Date', () => {
      expect(typebox({ type: 'date' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'Codec(Type.String()).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString())',
      )
    })

    it('x-coerce: false overrides paramIn (user opt-out wins)', () => {
      expect(
        typebox({ type: 'number', 'x-coerce': false }, 'Schema', false, { paramIn: 'query' }),
      ).toBe('Type.Number()')
    })
  })

  describe('x-not-message', () => {
    it('rides through Type.Any errorMessage for ajv-compatible downstreams', () => {
      expect(typebox({ not: { type: 'number' }, 'x-not-message': 'cannot be number' })).toBe(
        'Type.Any({not:Type.Number(),errorMessage:"cannot be number"})',
      )
    })
  })

  describe('#101: an optional property with a default is wrapped once', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'object', properties: { n: { type: 'integer', default: 1 } } },
        undefined,
        'Type.Object({n:Type.Optional(Type.Integer({default:1}))})',
      ],
      [
        { type: 'object', properties: { n: { type: 'integer', default: 1 } }, required: ['n'] },
        undefined,
        'Type.Object({n:Type.Optional(Type.Integer({default:1}))})',
      ],
      [
        { type: 'object', properties: { n: { type: 'string', default: 'x', nullable: true } } },
        undefined,
        'Type.Object({n:Type.Optional(Type.Union([Type.String({default:"x"}),Type.Null()]))})',
      ],
      [
        { type: 'object', properties: { n: { allOf: [{ type: 'string' }, { default: 'x' }] } } },
        undefined,
        'Type.Object({n:Type.Optional(Type.Intersect([Type.String()],{default:"x"}))})',
      ],
    ])('typebox(%o, %o) → %s', (schema, options, expected) => {
      expect(typebox(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#106: a $ref beside a default is wrapped once', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        {
          type: 'object',
          properties: { ref_def: { $ref: '#/components/schemas/Count', default: 3 } },
        },
        undefined,
        'Type.Object({ref_def:Type.Optional(Type.Intersect([CountSchema],{default:3}))})',
      ],
      [
        { $ref: '#/components/schemas/Count', nullable: true },
        undefined,
        'Type.Union([CountSchema,Type.Null()])',
      ],
    ])('typebox(%o, %o) → %s', (schema, options, expected) => {
      expect(typebox(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  // What documents a node beside a `$ref`, or beside the one member of an `allOf`, rides on a
  // one-member intersection, as a `default` does: the referenced schema is shared (#639).
  describe('#639: a reference keeps what documents the node', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { allOf: [{ $ref: '#/$defs/Title' }], description: 'D' },
        'Type.Intersect([TitleSchema],{description:"D"})',
      ],
      [
        { $ref: '#/$defs/Title', description: 'D' },
        'Type.Intersect([TitleSchema],{description:"D"})',
      ],
      [
        { $ref: '#/$defs/Title', examples: ['a'], deprecated: true, readOnly: true },
        'Type.Intersect([TitleSchema],{examples:["a"],deprecated:true,readOnly:true})',
      ],
      [
        { allOf: [{ $ref: '#/$defs/Title' }], description: 'D', default: 'x' },
        'Type.Optional(Type.Intersect([TitleSchema],{default:"x",description:"D"}))',
      ],
      [
        { $ref: '#/$defs/Title', description: 'D', default: 'x' },
        'Type.Optional(Type.Intersect([TitleSchema],{default:"x",description:"D"}))',
      ],
      [
        { $ref: '#/$defs/Title', description: 'D', nullable: true },
        'Type.Union([Type.Intersect([TitleSchema],{description:"D"}),Type.Null()])',
      ],
      [
        { allOf: [{ type: 'string' }], description: 'D' },
        'Type.Intersect([Type.String()],{description:"D"})',
      ],
      [
        {
          type: 'object',
          properties: { p: { allOf: [{ $ref: '#/$defs/Title' }], description: 'D' } },
          required: ['p'],
        },
        'Type.Object({p:Type.Intersect([TitleSchema],{description:"D"})})',
      ],
      [{ allOf: [{ $ref: '#/$defs/Title' }] }, 'TitleSchema'],
      [{ $ref: '#/$defs/Title' }, 'TitleSchema'],
    ])('typebox(%o) → %s', (schema, expected) => {
      expect(typebox(schema)).toBe(expected)
    })

    it('carries x-allOf-message beside the one member of an allOf', () => {
      expect(typebox({ allOf: [{ $ref: '#/$defs/Title' }], 'x-allOf-message': 'm' })).toBe(
        'Type.Intersect([TitleSchema],{errorMessage:"m"})',
      )
    })

    it('gives the options to a Type.Ref, which takes them itself', () => {
      expect(typebox({ $ref: '#', description: 'D' }, 'Node')).toBe(
        `Type.Ref('Node',{description:"D"})`,
      )
      expect(
        typebox({ $ref: '#/$defs/Peer', description: 'D' }, 'Node', false, {
          cyclicRefs: new Set(['Peer']),
        }),
      ).toBe(`Type.Intersect([PeerSchema],{description:"D"})`)
    })
  })
})

describe('allOf keyword members', () => {
  it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
    [{ allOf: [{ type: 'integer' }, { minimum: 5 }] }, undefined, 'Type.Integer({minimum:5})'],
    // A keyword with no typed member beside it holds a number and lets any other value through.
    [
      { allOf: [{ minimum: 5 }] },
      undefined,
      'Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String(),Type.Number({minimum:5}),Type.Boolean(),Type.Null(),Type.Object({})]))',
    ],
    [
      { type: 'integer' },
      { paramIn: 'query' },
      'Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
    ],
    [
      { type: 'boolean' },
      { paramIn: 'path' },
      `Codec(Type.String({pattern:"^(?:[Tt][Rr][Uu][Ee]|1|[Yy][Ee][Ss]|[Oo][Nn]|[Yy]|[Ee][Nn][Aa][Bb][Ll][Ee][Dd]|[Ff][Aa][Ll][Ss][Ee]|0|[Nn][Oo]|[Oo][Ff][Ff]|[Nn]|[Dd][Ii][Ss][Aa][Bb][Ll][Ee][Dd])$"})).Decode((value)=>/^(?:true|1|yes|on|y|enabled)$/i.test(value)).Encode((value)=>value?'true':'false')`,
    ],
  ])('typebox(%o, %o) → %s', (schema, options, expected) => {
    expect(typebox(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('a null member and a null enum value are emitted once (#16, #20)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ anyOf: [{ type: 'string' }, { type: 'null' }] }, 'Type.Union([Type.String(),Type.Null()])'],
    [
      { type: ['string', 'null'], enum: ['a', 'b', null] },
      'Type.Union([Type.Union([Type.Literal("a"),Type.Literal("b")]),Type.Null()])',
    ],
  ])('typebox(%o) → %s', (input, expected) => {
    expect(typebox(input)).toBe(expected)
  })
})

describe('the bounds of a number read from text run as TypeBox checks a number (#30)', () => {
  /** Runs the emitted expression with stand-ins for `Type` and `Codec`, collecting its refinements. */
  function accepts(schema: JSONSchema): (text: string) => boolean {
    const refinements: ((text: string) => boolean)[] = []
    const Type = {
      String: () => ({}),
      Refine: (inner: unknown, check: (text: string) => boolean) => {
        refinements.push(check)
        return inner
      },
    }
    const Codec = () => ({ Decode: () => ({ Encode: () => ({}) }) })
    // oxlint-disable-next-line typescript/no-implied-eval, eslint/no-new-func -- the test runs the emitted source itself
    new Function(
      'Type',
      'Codec',
      `return ${typebox(schema, 'Schema', false, { paramIn: 'query' })}`,
    )(Type, Codec)
    return (text) => refinements.every((check) => check(text))
  }

  it.concurrent.each<[JSONSchema, string, boolean]>([
    [{ type: 'number', multipleOf: 0.1 }, '1000000000', true],
    [{ type: 'number', multipleOf: 0.001 }, '12345678901234', true],
    [{ type: 'number', multipleOf: 0.1 }, '0.3', true],
    [{ type: 'number', multipleOf: 0.1 }, '0.35', false],
    [{ type: 'integer', multipleOf: 3 }, '9', true],
    [{ type: 'integer', multipleOf: 3 }, '10', false],
    [{ type: 'integer', minimum: 1, maximum: 100 }, '100', true],
    [{ type: 'integer', minimum: 1, maximum: 100 }, '500', false],
    [{ type: 'integer', minimum: 1, maximum: 100 }, '0', false],
  ])('%o accepts %s: %s', (schema, text, expected) => {
    expect(accepts(schema)(text)).toBe(expected)
  })
})

describe('typebox nullable anyOf default beside a $ref to a bigint', () => {
  it('leaves the default out, so the schema stays serializable', () => {
    const definitions = { Big: { type: 'integer', format: 'bigint' } } satisfies {
      [name: string]: JSONSchema
    }
    expect(
      typebox({ anyOf: [{ $ref: '#/$defs/Big' }, { type: 'null' }], default: 5 }, 'Schema', false, {
        definitions,
      }),
    ).toBe('Type.Union([BigSchema,Type.Null()])')
  })
})

describe('typebox union default beside a bigint and an int64 member', () => {
  it('keeps the default, which the int64 Type.Integer member takes', () => {
    const definitions = { Big: { type: 'integer', format: 'bigint' } } satisfies {
      [name: string]: JSONSchema
    }
    expect(
      typebox(
        { anyOf: [{ $ref: '#/$defs/Big' }, { type: 'integer', format: 'int64' }], default: 5 },
        'Schema',
        false,
        { definitions },
      ),
    ).toBe('Type.Optional(Type.Union([BigSchema,Type.Integer()],{default:5}))')
  })
})

describe('typebox default read by the node TypeBox emits (#86)', () => {
  const definitions = {
    Big: { type: 'integer', format: 'bigint' },
    Text: { type: ['integer', 'string'], format: 'bigint' },
  } satisfies {
    [name: string]: JSONSchema
  }
  it.each([
    [
      { anyOf: [{ $ref: '#/$defs/Big' }, { type: 'string' }], default: 5 },
      'Type.Optional(Type.Union([BigSchema,Type.String()],{default:"5"}))',
    ],
    [
      { oneOf: [{ type: 'string' }, { $ref: '#/$defs/Big' }], default: 5 },
      'Type.Optional(Type.Union([Type.String(),BigSchema],{default:"5"}))',
    ],
    [
      { anyOf: [{ $ref: '#/$defs/Big' }, { type: 'integer' }], default: 5 },
      'Type.Optional(Type.Union([BigSchema,Type.Integer()],{default:5}))',
    ],
    [
      { anyOf: [{ $ref: '#/$defs/Big' }, { type: 'null' }], default: 5 },
      'Type.Union([BigSchema,Type.Null()])',
    ],
    [
      { type: ['integer', 'string'], format: 'bigint', default: 5 },
      'Type.Optional(Type.Union([Type.BigInt(),Type.String()],{default:"5"}))',
    ],
    [
      { type: ['integer', 'string'], default: 5 },
      'Type.Optional(Type.Union([Type.Integer(),Type.String()],{default:5}))',
    ],
    [
      { type: ['integer', 'number'], format: 'bigint', default: 5 },
      'Type.Optional(Type.Number({default:5}))',
    ],
    [
      {
        anyOf: [{ type: ['integer', 'string'], format: 'bigint' }, { type: 'boolean' }],
        default: 'abc',
      },
      'Type.Optional(Type.Union([Type.Union([Type.BigInt(),Type.String()]),Type.Boolean()],{default:"abc"}))',
    ],
    [
      { anyOf: [{ $ref: '#/$defs/Text' }, { type: 'null' }], default: 'abc' },
      'Type.Optional(Type.Union([TextSchema,Type.Null()],{default:"abc"}))',
    ],
    [
      {
        anyOf: [{ type: ['integer', 'number'], format: 'bigint' }, { type: 'string' }],
        default: 5,
      },
      'Type.Optional(Type.Union([Type.Number(),Type.String()],{default:5}))',
    ],
    [
      {
        oneOf: [{ $ref: '#/$defs/Big' }, { type: 'string' }],
        anyOf: [{ type: 'string' }, { type: 'integer' }],
        default: 5,
      },
      // Both unions apply, each a member of the intersection (#643).
      'Type.Optional(Type.Intersect([Type.Union([BigSchema,Type.String()]),Type.Union([Type.String(),Type.Integer()])],{default:"5"}))',
    ],
    [
      {
        anyOf: [{ anyOf: [{ $ref: '#/$defs/Big' }, { type: 'string' }] }, { type: 'boolean' }],
        default: 5,
      },
      'Type.Optional(Type.Union([Type.Union([BigSchema,Type.String()]),Type.Boolean()],{default:"5"}))',
    ],
    [
      { anyOf: [{ type: ['integer', 'string'] }, { type: 'boolean' }], default: 5 },
      'Type.Optional(Type.Union([Type.Union([Type.Integer(),Type.String()]),Type.Boolean()],{default:5}))',
    ],
    [{ $ref: '#/$defs/Big', anyOf: [{ type: 'string' }], default: 5 }, 'BigSchema'],
    [
      { $ref: '#/$defs/Text', default: 5 },
      'Type.Optional(Type.Intersect([TextSchema],{default:"5"}))',
    ],
    [
      { anyOf: [{ $ref: '#/$defs/Text' }, { type: 'null' }], default: 5 },
      'Type.Optional(Type.Union([TextSchema,Type.Null()],{default:"5"}))',
    ],
    [
      { oneOf: [], nullable: true, default: null },
      'Type.Optional(Type.Union([Type.Any({default:null}),Type.Null()]))',
    ],
    [
      { type: ['integer', 'string'], properties: { a: { type: 'string' } }, default: 'x' },
      'Type.Object({a:Type.Optional(Type.String())})',
    ],
    [
      { type: ['array', 'object'], default: {} },
      'Type.Optional(Type.Union([Type.Array(Type.Any()),Type.Object({})],{default:{}}))',
    ],
    [
      { allOf: [{ type: ['integer', 'string'] }], default: 5 },
      'Type.Optional(Type.Intersect([Type.Union([Type.Integer(),Type.String()])],{default:5}))',
    ],
  ] satisfies [JSONSchema, string][])('%o → %s', (schema, expected) => {
    expect(typebox(schema, 'Schema', false, { definitions })).toBe(expected)
  })
})

describe('typebox property whose bigint default is left out', () => {
  const definitions = { Big: { type: 'integer', format: 'bigint' } } satisfies {
    [name: string]: JSONSchema
  }
  const properties = {
    plain: { type: 'integer', format: 'bigint', default: 5 },
    ref: { $ref: '#/$defs/Big', default: 5 },
    allOf: { allOf: [{ $ref: '#/$defs/Big' }, { default: 5 }] },
    nullable: { anyOf: [{ $ref: '#/$defs/Big' }, { type: 'null' }], default: 5 },
  } satisfies { [name: string]: JSONSchema }

  it('stays required when the object requires it', () => {
    expect(
      typebox({ type: 'object', required: Object.keys(properties), properties }, 'Schema', false, {
        definitions,
      }),
    ).toBe(
      'Type.Object({plain:Type.BigInt(),ref:BigSchema,allOf:BigSchema,nullable:Type.Union([BigSchema,Type.Null()])})',
    )
  })

  it('is optional once, when the object does not require it', () => {
    expect(typebox({ type: 'object', properties }, 'Schema', false, { definitions })).toBe(
      'Type.Object({plain:Type.Optional(Type.BigInt()),ref:Type.Optional(BigSchema),allOf:Type.Optional(BigSchema),nullable:Type.Optional(Type.Union([BigSchema,Type.Null()]))})',
    )
  })

  it('keeps its text default and one Type.Optional on the string wire', () => {
    expect(
      typebox({ type: 'object', properties: { plain: properties.plain } }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'Type.Object({plain:Type.Optional(Codec(Type.String({pattern:"^-?\\\\d+$",default:"5"})).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value)))})',
    )
  })
})

describe('required keys beside unevaluatedProperties (#261)', () => {
  it('does not declare a required key, which TypeBox would count as evaluated', () => {
    expect(
      typebox({ type: 'object', required: ['a'], unevaluatedProperties: false }, 'Schema', false),
    ).toBe('Type.Object({},{required:["a"],unevaluatedProperties:false})')
  })
})

describe('a 64-bit digit-string default (#312)', () => {
  it('stays a number for Type.Integer, and is left out of a Type.BigInt', () => {
    expect(typebox({ type: 'integer', format: 'int64', default: '9223372036854775807' })).toBe(
      'Type.Optional(Type.Integer({default:9223372036854776000}))',
    )
    expect(typebox({ type: 'integer', format: 'bigint', default: '123456789012345678901' })).toBe(
      'Type.BigInt()',
    )
  })

  it('stays a number for a Type.Integer with an allOf beside it (#336 review)', () => {
    expect(
      typebox({
        type: 'integer',
        format: 'int64',
        allOf: [{ minimum: 0 }],
        default: '9223372036854775807',
      }),
    ).toBe(
      'Type.Optional(Type.Intersect([Type.Unsafe<any>(Type.Union([Type.Array(Type.Unknown()),Type.String(),Type.Number({minimum:0}),Type.Boolean(),Type.Null(),Type.Object({})]))],{default:9223372036854776000}))',
    )
  })
})

// #262: `Value.Check` ignores `required` on a record, so a required key is declared.
describe('required beside a record', () => {
  it.each<[JSONSchema, string]>([
    [
      { type: 'object', additionalProperties: { type: 'string' }, required: ['a'] },
      'Type.Object({a:Type.String()},{additionalProperties:Type.String()})',
    ],
    [
      { type: 'object', additionalProperties: { type: 'integer' }, required: ['a', 'b'] },
      'Type.Object({a:Type.Integer(),b:Type.Integer()},{additionalProperties:Type.Integer()})',
    ],
    [
      { type: 'object', additionalProperties: { type: 'string' } },
      'Type.Record(Type.String(),Type.String())',
    ],
    [
      { type: 'object', additionalProperties: { type: 'string' }, required: [] },
      'Type.Record(Type.String(),Type.String())',
    ],
  ])('typebox(%o) → %s', (schema, expected) => {
    expect(typebox(schema)).toBe(expected)
  })
})

// #308: `additionalProperties` beside a combinator holds the keys the node itself leaves.
describe('additionalProperties beside a combinator', () => {
  const others = 'Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Any())'

  it('closes the node over its own properties, beside the other JSON types', () => {
    expect(
      typebox({
        allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
        properties: { b: { type: 'integer' } },
        additionalProperties: false,
      }),
    ).toBe(
      `Type.Intersect([Type.Intersect([Type.Object({b:Type.Optional(Type.Integer())}),Type.Object({a:Type.Optional(Type.String())})]),Type.Union([Type.Object({b:Type.Optional(Type.Any())},{additionalProperties:false}),${others}])])`,
    )
  })

  it('holds a schema for the keys the node leaves', () => {
    expect(
      typebox({
        anyOf: [{ type: 'object' }, { type: 'string' }],
        additionalProperties: { type: 'string' },
      }),
    ).toBe(
      'Type.Intersect([Type.Union([Type.Object({}),Type.String()]),Type.Union([Type.Record(Type.String(),Type.String()),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Any())])])',
    )
  })

  it('leaves an additionalProperties that refuses nothing', () => {
    expect(
      typebox({ allOf: [{ type: 'object', properties: { a: {} } }], additionalProperties: true }),
    ).toBe('Type.Object({a:Type.Optional(Type.Any())})')
  })
})

describe('per-keyword messages on an untyped object-key check (#375)', () => {
  it("checks each keyword on its own, under its own message or the node's", () => {
    expect(
      typebox({
        minProperties: 1,
        maxProperties: 2,
        'x-minProperties-message': 'need one',
        'x-error-message': 'bad',
      }),
    ).toBe(
      `Type.Unsafe<any>(Type.Union([Type.Object({},{minProperties:1,maxProperties:2,errorMessage:{minProperties:"need one"}}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())],{errorMessage:"bad"}))`,
    )
  })

  it('stays one check with no per-keyword message', () => {
    expect(typebox({ minProperties: 1, maxProperties: 2, 'x-error-message': 'bad' })).toBe(
      `Type.Unsafe<any>(Type.Union([Type.Object({},{minProperties:1,maxProperties:2}),Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())],{errorMessage:"bad"}))`,
    )
  })
})

describe('an array keyword with no message of its own reports x-error-message (#358)', () => {
  it('names each keyword the node has, and no other', () => {
    expect(
      typebox({
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        uniqueItems: true,
        'x-error-message': 'bad',
      }),
    ).toBe(
      'Type.Array(Type.String(),{minItems:1,uniqueItems:true,errorMessage:{type:"bad",minItems:"bad",uniqueItems:"bad"}})',
    )
  })
})
