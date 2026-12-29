import { describe, expect, it } from 'vite-plus/test'

import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { arktype } from './arktype.js'

describe('arktype', () => {
  // Standalone exports (isArktype=false): cross-schema refs are value references to imported
  // consts; self-refs and unresolvable pointers stay quoted. See the scope-mode pair below.
  describe('ref (standalone)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ $ref: '#/components/schemas/User' }, 'UserSchema'],
      [{ $ref: '#/components/schemas/UserProfile' }, 'UserProfileSchema'],
      [{ $ref: '#/definitions/Item' }, 'ItemSchema'],
      [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      [{ $ref: '#' }, '"Schema"'],
      [{ $ref: '' }, '"unknown"'],
      [{ $ref: '#/components/schemas/User', nullable: true }, 'type(UserSchema).or("null")'],
      [{ type: 'array', items: { $ref: '#/components/schemas/User' } }, 'type(UserSchema).array()'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  // Scope mode (isArktype=true): refs resolve through scope({...}) as DSL keyword strings.
  describe('ref (scope)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ $ref: '#/components/schemas/User' }, '"UserSchema"'],
      [{ $ref: '#/components/schemas/User', nullable: true }, '"UserSchema | null"'],
      [{ type: 'array', items: { $ref: '#/components/schemas/User' } }, '"UserSchema[]"'],
      [
        {
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        '"ASchema | BSchema"',
      ],
      [
        {
          allOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        '"ASchema & BSchema"',
      ],
      // An array of a discriminated union stays a definition the scope resolves; the
      // global `type(...)` cannot see the scope's aliases.
      [
        {
          type: 'array',
          items: {
            oneOf: [{ $ref: '#/$defs/A' }, { $ref: '#/$defs/B' }],
            discriminator: { propertyName: 'kind' },
          },
        },
        '[[["ASchema","&",{"kind":"\'A\'"}],"|",["BSchema","&",{"kind":"\'B\'"}]],"[]"]',
      ],
    ])('arktype(%o, "Schema", true) → %s', (input, expected) => {
      expect(arktype(input, 'Schema', true)).toBe(expected)
    })
  })

  describe('oneOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          oneOf: [{ type: 'string' }, { type: 'number' }],
        },
        '"string | number"',
      ],
      [
        {
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'type(ASchema).or(BSchema)',
      ],
      [
        {
          oneOf: [{ type: 'string' }, { type: 'number' }],
          nullable: true,
        },
        '"string | number | null"',
      ],
      [{ oneOf: [] }, '"unknown"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('anyOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          anyOf: [{ type: 'string' }, { type: 'number' }],
        },
        '"string | number"',
      ],
      [
        {
          anyOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        },
        'type(CatSchema).or(DogSchema)',
      ],
      [
        {
          anyOf: [{ type: 'string' }, { type: 'boolean' }],
          nullable: true,
        },
        '"string | boolean | null"',
      ],
      [{ anyOf: [] }, '"unknown"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('allOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          allOf: [{ type: 'string' }, { type: 'number' }],
        },
        '"string & number"',
      ],
      [
        {
          allOf: [{ $ref: '#/components/schemas/A' }],
        },
        'ASchema',
      ],
      [
        {
          allOf: [{ type: 'string' }, { type: 'number' }],
          nullable: true,
        },
        '"string & number | null"',
      ],
      [{ allOf: [] }, '"unknown"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('not', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { not: { type: 'string' } },
        `type("unknown").narrow((data: unknown) => typeof data !== 'string')`,
      ],
      [
        { not: { type: 'integer' } },
        `type("unknown").narrow((data: unknown) => typeof data !== 'number' || !globalThis.Number.isInteger(data))`,
      ],
      [
        { not: { type: 'boolean' } },
        `type("unknown").narrow((data: unknown) => typeof data !== 'boolean')`,
      ],
      [
        { not: { type: 'string' }, nullable: true },
        `type(type("unknown").narrow((data: unknown) => typeof data !== 'string')).or("null")`,
      ],
      [
        { not: { type: 'string' }, type: ['null'] },
        `type("null").narrow((data: unknown) => typeof data !== 'string')`,
      ],
      [{ not: { const: 42 } }, `type("unknown").narrow((data: unknown) => data !== 42)`],
      [
        { not: { enum: ['a', 'b'] } },
        `type("unknown").narrow((data: unknown) => !["a","b"].includes(data as never))`,
      ],
      [
        { type: 'integer', format: 'int64', not: { enum: [0] } },
        'type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n)).narrow((data: unknown) => ![0n].includes(data as never))',
      ],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('const', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ const: 'fixed' }, '"\'fixed\'"'],
      [{ const: 42 }, '"42"'],
      [{ const: true }, '"true"'],
      [{ const: 'fixed', nullable: true }, '"\'fixed\' | null"'],
      [
        { const: { a: 1 } },
        'type("unknown").narrow((data: unknown): data is {"a":1} => (typeof data===\'object\'&&data!==null&&!globalThis.Array.isArray(data)&&globalThis.Object.keys(data).length===1&&globalThis.Object.hasOwn(data,"a")&&globalThis.Reflect.get(data,"a")===1))',
      ],
      [
        { const: [1, 2] },
        'type("unknown").narrow((data: unknown): data is [1,2] => (globalThis.Array.isArray(data)&&data.length===2&&data[0]===1&&data[1]===2))',
      ],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('enum', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ enum: ['A', 'B', 'C'] }, "\"'A' | 'B' | 'C'\""],
      [{ enum: ['A', 'B'], nullable: true }, "\"'A' | 'B' | null\""],
      [{ enum: [1, 2, 3] }, '"1 | 2 | 3"'],
      [{ enum: [true, false] }, '"true | false"'],
      [{ enum: ['only'] }, '"\'only\'"'],
      [{ enum: [null] }, '"null"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('string', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'string' }, '"string"'],
      [{ type: 'string', nullable: true }, '"string | null"'],
      [{ type: ['string', 'null'] }, '"string | null"'],
      [{ type: 'string', format: 'email' }, '"string.email"'],
      [{ type: 'string', format: 'uuid' }, '"string.uuid"'],
      [{ type: 'string', format: 'uri' }, '"string.url"'],
      [{ type: 'string', format: 'ipv4' }, '"string.ip.v4"'],
      [{ type: 'string', format: 'ipv6' }, '"string.ip.v6"'],
      [
        { type: 'string', format: 'date-time' },
        'type(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/)',
      ],
      [
        { type: 'string', format: 'date' },
        'type(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/)',
      ],
      [
        { type: 'string', minLength: 1 },
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 1 || ctx.reject({ code: "minLength", rule: 1, actual: globalThis.String(globalThis.Array.from(data).length) }))',
      ],
      [
        { type: 'string', maxLength: 100 },
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length <= 100 || ctx.reject({ code: "maxLength", rule: 100, actual: globalThis.String(globalThis.Array.from(data).length) }))',
      ],
      [
        { type: 'string', minLength: 3, maxLength: 20 },
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 3 || ctx.reject({ code: "minLength", rule: 3, actual: globalThis.String(globalThis.Array.from(data).length) })).narrow((data, ctx) => globalThis.Array.from(data).length <= 20 || ctx.reject({ code: "maxLength", rule: 20, actual: globalThis.String(globalThis.Array.from(data).length) }))',
      ],
      [
        { type: 'string', minLength: 5, maxLength: 5 },
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length === 5 || ctx.reject({ code: "exactLength", rule: 5, actual: globalThis.String(globalThis.Array.from(data).length) }))',
      ],
      [{ type: 'string', pattern: '^\\w+$' }, 'type("string").and(/^\\w+$/)'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('number', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'number' }, '"number"'],
      [{ type: 'number', nullable: true }, '"number | null"'],
      [{ type: ['number', 'null'] }, '"number | null"'],
      [{ type: 'number', minimum: 0 }, '"number >= 0"'],
      [{ type: 'number', maximum: 100 }, '"number <= 100"'],
      [{ type: 'number', minimum: 0, maximum: 100 }, '"number >= 0 & number <= 100"'],
      [{ type: 'number', exclusiveMinimum: 0 }, '"number > 0"'],
      [{ type: 'number', exclusiveMaximum: 100 }, '"number < 100"'],
      [{ type: 'number', multipleOf: 2 }, '"number % 2"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('integer', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'integer' }, '"number.integer"'],
      [{ type: 'integer', nullable: true }, '"number.integer | null"'],
      [{ type: ['integer', 'null'] }, '"number.integer | null"'],
      [{ type: 'integer', minimum: 0 }, '"number.integer >= 0"'],
      [{ type: 'integer', maximum: 100 }, '"number.integer <= 100"'],
      [{ type: 'integer', exclusiveMinimum: 0 }, '"number.integer > 0"'],
      [{ type: 'integer', exclusiveMaximum: 100 }, '"number.integer < 100"'],
      [{ type: 'integer', multipleOf: 5 }, '"number.integer % 5"'],
      [{ type: 'integer', format: 'bigint' }, '"bigint"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('boolean', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'boolean' }, '"boolean"'],
      [{ type: 'boolean', nullable: true }, '"boolean | null"'],
      [{ type: ['boolean', 'null'] }, '"boolean | null"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('array', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'array', items: { type: 'string' } }, '"string[]"'],
      [{ type: 'array', items: { type: 'number' } }, '"number[]"'],
      [{ type: 'array', items: { type: 'boolean' } }, '"boolean[]"'],
      [
        {
          type: 'array',
          items: { type: 'string' },
          nullable: true,
        },
        '"string[] | null"',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
        },
        'type("string[]").and(type("unknown[] >= 1"))',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          maxItems: 10,
        },
        'type("string[]").and(type("unknown[] <= 10"))',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 10,
        },
        'type("string[]").and(type("1 <= unknown[] <= 10"))',
      ],
      [
        {
          type: 'array',
          items: { type: 'string' },
          minItems: 5,
          maxItems: 5,
        },
        'type("string[]").and(type("unknown[] == 5"))',
      ],
      [{ type: 'array' }, '"unknown[]"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('object', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { type: 'object' },
        'type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        {
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
        },
        'type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        {
          type: 'object',
          properties: { name: { type: 'string' } },
        },
        'type({"name?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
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
        'type({name:"string","age?":"number.integer"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        {
          type: 'object',
          properties: { test: { type: 'string' } },
          required: ['test'],
          additionalProperties: false,
        },
        'type({test:"string","+":"reject"})',
      ],
      [
        {
          type: 'object',
          properties: {
            kind: { const: 'A' },
          },
          required: ['kind'],
        },
        'type({kind:"\'A\'"})',
      ],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('date', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'date' }, '"Date"'],
      [{ type: 'date', nullable: true }, '"Date | null"'],
      [{ type: ['date', 'null'] }, '"Date | null"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('null', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'null' }, '"null"'],
      [{ type: 'null', nullable: true }, '"null"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('unknown (fallback)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{}, '"unknown"'],
      [{ nullable: true }, '"unknown | null"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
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
        [{ $ref: '#/definitions/Address' }, 'AddressSchema'],
        [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      ])('arktype(%o, "Schema", false, { openapi: true }) → %s', (input, expected) => {
        expect(arktype(input, 'Schema', false, { openapi: true })).toBe(expected)
      })
    })

    describe('object with openapi refs', () => {
      it('should resolve $ref in object properties with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          type: 'object',
          properties: {
            pet: { $ref: '#/components/schemas/Pet' },
          },
          required: ['pet'],
        }
        expect(arktype(schema, 'Schema', false, { openapi: true })).toBe('type({pet:PetSchema})')
      })
    })

    describe('combinators with openapi refs', () => {
      it('should resolve oneOf $refs with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        }
        expect(arktype(schema, 'Schema', false, { openapi: true })).toBe(
          'type(CatSchema).or(DogSchema)',
        )
      })
    })

    describe('openapi edge cases', () => {
      it.concurrent.each<[JSONSchema, string, string]>([
        // Self-reference: resolved name equals rootName → stays quoted to avoid a TDZ on the const
        [{ $ref: '#/components/schemas/User' }, 'UserSchema', '"UserSchema"'],
        // Nullable cross-ref with openapi
        [
          { $ref: '#/components/schemas/Pet', nullable: true },
          'TestSchema',
          'type(PetSchema).or("null")',
        ],
        // allOf with openapi ref
        [{ allOf: [{ $ref: '#/components/schemas/Base' }] }, 'TestSchema', 'BaseSchema'],
        // anyOf with openapi ref and inline — mixed union keeps the inline part quoted
        [
          { anyOf: [{ $ref: '#/components/schemas/A' }, { type: 'string' }] },
          'TestSchema',
          'type(ASchema).or("string")',
        ],
        // URL-encoded $ref with openapi
        [{ $ref: '#/components/schemas/My%20Schema' }, 'TestSchema', 'MySchemaSchema'],
      ])('arktype(%o, %s, false, { openapi: true }) → %s', (input, rootName, expected) => {
        expect(arktype(input, rootName, false, { openapi: true })).toBe(expected)
      })
    })
  })

  describe('ref edge cases (non-openapi)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      // Relative reference (#SomeRef) — cross-ref, value reference in standalone
      [{ $ref: '#SomeRef' }, 'SomeRefSchema'],
      // External file or URL without fragment → unknown
      [{ $ref: 'other.json#/definitions/Foo' }, '"unknown"'],
      [{ $ref: 'https://example.com/schemas/User.json' }, '"unknown"'],
      [{ $ref: 'relative/path' }, '"unknown"'],
      // Self reference #
      [{ $ref: '#' }, '"Schema"'],
    ])('arktype(%o) → %s', (input, expected) => {
      expect(arktype(input)).toBe(expected)
    })
  })

  describe('empty combinators', () => {
    it('should handle empty oneOf', () => {
      expect(arktype({ oneOf: [] })).toBe('"unknown"')
    })

    it('should handle empty anyOf', () => {
      expect(arktype({ anyOf: [] })).toBe('"unknown"')
    })
  })

  describe('wrap edge cases', () => {
    it('should handle nullable via type array with null', () => {
      expect(arktype({ type: ['string', 'null'] })).toBe('"string | null"')
    })
  })

  describe('readonly option', () => {
    it('should add .readonly() to object', () => {
      expect(
        arktype(
          { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
          'Schema',
          false,
          { readonly: true },
        ),
      ).toBe(
        'type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).readonly()',
      )
    })

    it('should not add .readonly() to string', () => {
      expect(arktype({ type: 'string' }, 'Schema', false, { readonly: true })).toBe('"string"')
    })
  })

  describe('code-emitting extensions (unsafeCodeExtensions)', () => {
    const unsafe = { unsafeCodeExtensions: true }

    it('appends x-narrow chain after type literal', () => {
      expect(
        arktype(
          { type: 'string', 'x-narrow': '.narrow((data) => data.length > 0)' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('type("string").narrow((data) => data.length > 0)')
    })

    it('silently ignores x-narrow when flag is not set', () => {
      expect(arktype({ type: 'string', 'x-narrow': '.narrow((data) => data.length > 0)' })).toBe(
        '"string"',
      )
    })

    it('silently ignores denylisted code', () => {
      expect(
        arktype(
          { type: 'string', 'x-narrow': '.narrow(() => eval("x"))' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('"string"')
    })
  })

  describe('x-brand', () => {
    it('should add .brand() for string', () => {
      expect(arktype({ type: 'string', 'x-brand': 'UserId' })).toBe(
        'type("string").brand("UserId")',
      )
    })

    it('should add .brand() for number with constraints', () => {
      expect(arktype({ type: 'number', minimum: 0, 'x-brand': 'Price' })).toBe(
        'type("number >= 0").brand("Price")',
      )
    })

    it('should add .brand() after nullable', () => {
      expect(arktype({ type: 'string', nullable: true, 'x-brand': 'Email' })).toBe(
        'type("string | null").brand("Email")',
      )
    })

    it('should add .brand() for integer', () => {
      expect(arktype({ type: 'integer', minimum: 0, 'x-brand': 'Quantity' })).toBe(
        'type("number.integer >= 0").brand("Quantity")',
      )
    })

    it('should add .brand() for array', () => {
      expect(
        arktype({ type: 'array', items: { type: 'string' }, minItems: 1, 'x-brand': 'Tags' }),
      ).toBe('type("string[]").and(type("unknown[] >= 1")).brand("Tags")')
    })

    it('should add .brand() for complex type', () => {
      expect(
        arktype({
          type: 'object',
          properties: { name: { type: 'string' } },
          required: ['name'],
          'x-brand': 'User',
        }),
      ).toBe(
        'type({name:"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).brand("User")',
      )
    })
  })

  describe('x-prefixItems-message', () => {
    it('attaches .describe to the tuple type', () => {
      expect(
        arktype({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'number' }],
          'x-prefixItems-message': 'bad tuple',
        }),
      ).toBe('type([["string","?"],["number","?"],"...","unknown[]"]).describe("bad tuple")')
    })

    it('falls through to plain tuple when message is absent', () => {
      expect(
        arktype({ type: 'array', prefixItems: [{ type: 'string' }, { type: 'number' }] }),
      ).toBe('type([["string","?"],["number","?"],"...","unknown[]"])')
    })
  })

  describe('x-items-message', () => {
    it('attaches .describe to the array type', () => {
      expect(
        arktype({ type: 'array', items: { type: 'string' }, 'x-items-message': 'bad items' }),
      ).toBe('type("string[]").describe("bad items")')
    })

    it('composes with min/max narrows', () => {
      expect(
        arktype({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          'x-items-message': 'bad items',
        }),
      ).toBe('type("string[]").and(type("unknown[] >= 1")).describe("bad items")')
    })
  })

  describe('x-implication-message', () => {
    it('takes precedence over x-anyOf-message', () => {
      expect(
        arktype({
          anyOf: [{ type: 'string' }, { type: 'number' }],
          'x-anyOf-message': 'any',
          'x-implication-message': 'implication failed',
        }),
      ).toBe('type("string | number").describe("implication failed")')
    })
  })

  describe('paramIn coercion', () => {
    it('query: number → "string.numeric.parse"', () => {
      expect(arktype({ type: 'number' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") })',
      )
    })

    it('query: integer → "string.integer.parse"', () => {
      expect(arktype({ type: 'integer' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })',
      )
    })

    it("path: boolean → type(\"'true' | 'false'\").pipe", () => {
      expect(arktype({ type: 'boolean' }, 'Schema', false, { paramIn: 'path' })).toBe(
        `type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))`,
      )
    })

    it('query: date → "string.date.parse"', () => {
      expect(arktype({ type: 'date' }, 'Schema', false, { paramIn: 'query' })).toBe(
        '"string.date.parse"',
      )
    })

    it('x-coerce: false overrides paramIn (user opt-out wins)', () => {
      expect(
        arktype({ type: 'number', 'x-coerce': false }, 'Schema', false, { paramIn: 'query' }),
      ).toBe('"number"')
    })

    it('query: integer with minimum → .to() constraint', () => {
      expect(arktype({ type: 'integer', minimum: 1 }, 'Schema', false, { paramIn: 'query' })).toBe(
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1")',
      )
    })

    it('query: integer with minimum+maximum → .to() constraint', () => {
      expect(
        arktype({ type: 'integer', minimum: 1, maximum: 100 }, 'Schema', false, {
          paramIn: 'query',
        }),
      ).toBe(
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1 & number.integer <= 100")',
      )
    })

    it('query: number with minimum → .to() constraint', () => {
      expect(arktype({ type: 'number', minimum: 0 }, 'Schema', false, { paramIn: 'query' })).toBe(
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") }).to("number >= 0")',
      )
    })
  })

  describe('x-unevaluatedProperties-message', () => {
    it('attaches the message to a narrow that rejects undeclared keys', () => {
      expect(
        arktype({
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['a'],
          unevaluatedProperties: false,
          'x-unevaluatedProperties-message': 'no extras',
        }),
      ).toBe(
        'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("no extras"))',
      )
    })
  })

  describe('x-unevaluatedItems-message (prefixItems tuple)', () => {
    it('reports the message for the length a closed tuple refuses', () => {
      expect(
        arktype({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: false,
          'x-unevaluatedItems-message': 'no extras',
        }),
      ).toBe(
        'type([["string","?"],["boolean","?"]]).configure({problem:(ctx) => "must be " + (ctx.code === "maxLength" || ctx.code === "exactLength" ? "no extras" : ctx.expected) + (ctx.actual ? " (was " + ctx.actual + ")" : "")})',
      )
    })

    it('sets it in definition syntax inside a scope', () => {
      expect(
        arktype(
          {
            type: 'array',
            prefixItems: [{ $ref: '#/$defs/A' }],
            unevaluatedItems: false,
            'x-unevaluatedItems-message': 'no extras',
          },
          'Schema',
          true,
        ),
      ).toBe(
        '[[["ASchema","?"]],"@",{problem:(ctx) => "must be " + (ctx.code === "maxLength" || ctx.code === "exactLength" ? "no extras" : ctx.expected) + (ctx.actual ? " (was " + ctx.actual + ")" : "")}]',
      )
    })

    it('emits a variadic tuple when unevaluatedItems is a schema', () => {
      expect(
        arktype({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: { type: 'integer' },
        }),
      ).toBe('type([["string","?"],["boolean","?"],"...","number.integer[]"])')
    })
  })

  describe('#98: shapes that threw at module load', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        // A `constructor` key in an object literal is checked against Object's own member.
        { type: 'object', properties: Object.fromEntries([['constructor', { type: 'integer' }]]) },
        { paramIn: 'query' },
        'type("object").pipe((data)=>(typeof data==="object"&&data!==null&&!globalThis.Array.isArray(data)?globalThis.Object.assign(globalThis.Object.create(null),data):data),type({"constructor?":type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })})).pipe((data) => ({ ...data }))',
      ],
      [
        { oneOf: [{ type: 'integer' }, { type: 'string' }] },
        { paramIn: 'path' },
        'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type("string")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })',
      ],
      [
        {
          allOf: [
            { type: 'integer', minimum: 1 },
            { type: 'integer', maximum: 5 },
          ],
        },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1 & number.integer <= 5")',
      ],
      [
        { anyOf: [{ type: 'number' }, { type: 'string' }] },
        { paramIn: 'query' },
        'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") }),type("string")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })',
      ],
    ])('arktype(%o, %o) → %s', (schema, options, expected) => {
      expect(arktype(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#103: the wire-parameter coercion of #96, and the JavaScript number grammar', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'number' },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") })',
      ],
      [
        { type: 'integer' },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })',
      ],
      [
        { type: 'integer', minimum: 1, maximum: 100 },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1 & number.integer <= 100")',
      ],
      [
        { type: 'integer', format: 'int32' },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= -2147483648 & number.integer <= 2147483647")',
      ],
      [
        { type: 'number', format: 'float32' },
        undefined,
        'type("number").atLeast(-3.4028234663852886e38).atMost(3.4028234663852886e38)',
      ],
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query' },
        'type("unknown").pipe((data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data]),type(type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })).array())',
      ],
      [
        { type: 'array', items: { type: 'integer' }, minItems: 1 },
        { paramIn: 'query' },
        'type("unknown").pipe((data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data]),type(type(type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })).array()).and(type("unknown[] >= 1")))',
      ],
      [
        { type: 'integer', enum: [1, 2] },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("1 | 2")',
      ],
      [
        { type: 'boolean', const: true },
        { paramIn: 'query' },
        'type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data)).to("true")',
      ],
      [
        { type: 'boolean' },
        { paramIn: 'query' },
        'type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))',
      ],
      [
        { type: 'integer', nullable: true },
        { paramIn: 'query' },
        'type("unknown").pipe((data)=>(data===\'null\'?null:data),type(type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })).or("null"))',
      ],
      [
        { minimum: 1 },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isFinite(value) ? value : ctx.error("a number") }).to("number >= 1")',
      ],
      [
        { type: 'integer', not: { const: 0 } },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).narrow((data: unknown) => data !== 0)',
      ],
      [
        { type: ['integer', 'string'] },
        { paramIn: 'query' },
        'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type("string")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })',
      ],
      [{ type: ['string', 'number'] }, undefined, '"string | number"'],
      [
        { type: 'integer', format: 'int64' },
        { paramIn: 'query' },
        'type("string").pipe((data, ctx) => (/^-?\\d+$/.test(data) ? globalThis.BigInt(data) : ctx.error("an integer"))).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n))',
      ],
      [
        { type: 'integer', format: 'uint64' },
        undefined,
        'type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= 0n && data <= 18446744073709551615n))',
      ],
      [
        { type: 'integer', format: 'int64', enum: [1, 2] },
        undefined,
        'type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).to("1n | 2n")',
      ],
      [
        { type: 'integer', format: 'bigint', minimum: 0 },
        undefined,
        'type("bigint").narrow((data, ctx) => data >= globalThis.BigInt(0) || ctx.reject({ code: "min", rule: 0 }))',
      ],
      [{ type: 'string', format: 'base64' }, undefined, '"string.base64"'],
      [{ type: 'string', format: 'base64url' }, undefined, '"string.base64.url"'],
      [{ type: 'string', format: 'hex' }, undefined, '"string.hex"'],
      [{ type: 'string', format: 'uuidv4' }, undefined, '"string.uuid.v4"'],
      [{ type: 'string', format: 'uuid', 'x-uuidVersion': 'v7' }, undefined, '"string.uuid.v7"'],
      [{ type: 'string', format: 'ipv4' }, undefined, '"string.ip.v4"'],
      [{ type: 'string', format: 'ipv6' }, undefined, '"string.ip.v6"'],
      [
        { type: 'string', format: 'date' },
        undefined,
        'type(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/)',
      ],
      [
        { type: 'string', format: 'date-time' },
        undefined,
        'type(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/)',
      ],
      [
        { type: 'string', format: 'time' },
        undefined,
        'type(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/)',
      ],
      [{ type: 'string', format: 'nanoid' }, undefined, 'type(/^[a-zA-Z0-9_-]{21}$/)'],
      [
        { type: 'string', format: 'httpUrl' },
        undefined,
        'type("string.url").and(/^https?:\\/\\//)',
      ],
      [{ type: 'string', format: 'binary' }, undefined, '"File"'],
      [{ type: 'string', format: 'trim' }, undefined, 'type("string.trim")'],
      [
        { type: 'string', format: 'email', 'x-trim': true },
        undefined,
        'type("string.trim").to("string.email")',
      ],
      [
        { type: 'string', 'x-trim': true, 'x-toLowerCase': true, pattern: '^[a-z]+$' },
        undefined,
        'type("string.trim").to("string.lower").to(/^[a-z]+$/)',
      ],
      [{ type: 'string', 'x-normalize': 'NFKC' }, undefined, 'type("string.normalize.NFKC")'],
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query', explode: false },
        'type("unknown").pipe((data)=>{if(typeof data!==\'string\')return data;const text=data;return (text===\'\'?[]:text.split(","))},type("unknown").pipe((data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data]),type(type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })).array()))',
      ],
      [
        { type: 'object', properties: { age: { type: 'integer' } } },
        { paramIn: 'query', style: 'deepObject' },
        'type("unknown").pipe((data)=>{if(typeof data!==\'object\'||data===null||globalThis.Array.isArray(data))return data;const out=globalThis.Object.entries(data).reduce<{[k:string]:unknown}>((acc,[key,value])=>{const name=/^[^[\\]]+\\[([^\\]]+)\\]$/u.exec(key)?.[1];return name===undefined?acc:{...acc,[name]:value}},{});return globalThis.Object.keys(out).length>0?out:data},type({"age?":type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })}))',
      ],
      [
        { type: 'object', properties: { id: { type: 'integer' } } },
        { paramIn: 'query', contentType: 'application/json' },
        '((s)=>type("unknown").as<typeof s.inferIn>().pipe((data,ctx)=>{if(typeof data!==\'string\')return data;try{return globalThis.JSON.parse(data)}catch{return ctx.error("JSON text")}}).to(s))(type({"id?":"number.integer"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))',
      ],
      // A property given by JSON content is read as the document it holds, the others from text.
      [
        {
          type: 'object',
          required: ['filter'],
          properties: {
            filter: { type: 'object', properties: { id: { type: 'integer' } } },
            page: { type: 'integer' },
          },
        },
        { paramIn: 'query', properties: { filter: { contentType: 'application/json' } } },
        `type({filter:((s)=>type("unknown").as<typeof s.inferIn>().pipe((data,ctx)=>{if(typeof data!=='string')return data;try{return globalThis.JSON.parse(data)}catch{return ctx.error("JSON text")}}).to(s))(type({"id?":"number.integer"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))),"page?":type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })})`,
      ],
    ])('arktype(%o, %o) → %s', (schema, options, expected) => {
      expect(arktype(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#105: minLength / maxLength count code points', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'string', minLength: 2, maxLength: 4 },
        undefined,
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 2 || ctx.reject({ code: "minLength", rule: 2, actual: globalThis.String(globalThis.Array.from(data).length) })).narrow((data, ctx) => globalThis.Array.from(data).length <= 4 || ctx.reject({ code: "maxLength", rule: 4, actual: globalThis.String(globalThis.Array.from(data).length) }))',
      ],
      [
        { type: 'string', minLength: 1, 'x-minLength-message': 'Name too short' },
        undefined,
        'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 1 || ctx.mustBe("Name too short"))',
      ],
    ])('arktype(%o, %o) → %s', (schema, options, expected) => {
      expect(arktype(schema, 'Schema', false, options)).toBe(expected)
    })
  })
})

describe('allOf keyword members', () => {
  it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
    [{ allOf: [{ type: 'integer' }, { minimum: 5 }] }, undefined, '"number.integer >= 5"'],
    [
      { allOf: [{ minimum: 5 }] },
      undefined,
      "type(\"unknown\").narrow((data) => (typeof data !== 'number' && typeof data !== 'bigint' || data >= 5))",
    ],
    [
      {
        allOf: [
          { minimum: 5, maximum: 9, 'x-minimum-message': 'low', 'x-maximum-message': 'high' },
        ],
      },
      undefined,
      "type(\"unknown\").narrow((data, ctx) => (typeof data !== 'number' && typeof data !== 'bigint' || data >= 5) || ctx.mustBe(\"low\")).narrow((data, ctx) => (typeof data !== 'number' && typeof data !== 'bigint' || data <= 9) || ctx.mustBe(\"high\"))",
    ],
    [
      { allOf: [{ type: 'integer' }, { minimum: 5 }] },
      { paramIn: 'query' },
      'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 5")',
    ],
  ])('arktype(%o, %o) → %s', (schema, options, expected) => {
    expect(arktype(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('a null member and a null enum value are emitted once (#16, #20)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ anyOf: [{ type: 'string' }, { type: 'null' }] }, '"string | null"'],
    [{ type: ['string', 'null'], enum: ['a', 'b', null] }, `"'a' | 'b' | null"`],
  ])('arktype(%o) → %s', (input, expected) => {
    expect(arktype(input)).toBe(expected)
  })
})

describe('a union too long for the string DSL (#21)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'string', enum: Array.from({ length: 16 }, (_, i) => `v${i}`) },
      `"'v0' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7' | 'v8' | 'v9' | 'v10' | 'v11' | 'v12' | 'v13' | 'v14' | 'v15'"`,
    ],
    [
      { type: 'string', enum: Array.from({ length: 17 }, (_, i) => `v${i}`) },
      'type.enumerated("v0","v1","v2","v3","v4","v5","v6","v7","v8","v9","v10","v11","v12","v13","v14","v15","v16")',
    ],
    [
      {
        type: 'string',
        oneOf: Array.from({ length: 17 }, (_, i) => `v${i}`).map((value) => ({ const: value })),
      },
      "type.enumerated('v0','v1','v2','v3','v4','v5','v6','v7','v8','v9','v10','v11','v12','v13','v14','v15','v16')",
    ],
    [
      { type: ['string', 'null'], enum: Array.from({ length: 17 }, (_, i) => `v${i}`) },
      `type(type.enumerated("v0","v1","v2","v3","v4","v5","v6","v7","v8","v9","v10","v11","v12","v13","v14","v15","v16")).or("null")`,
    ],
    [
      {
        anyOf: [
          ...Array.from({ length: 17 }, (_, i) => `v${i}`).map((value): JSONSchema => ({
            type: 'string',
            const: value,
          })),
          { type: 'string', format: 'email' },
        ],
      },
      `type("'v0' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7' | 'v8' | 'v9' | 'v10' | 'v11'").or("'v12' | 'v13' | 'v14' | 'v15' | 'v16' | string.email")`,
    ],
  ])('arktype(%o) → %s', (input, expected) => {
    expect(arktype(input)).toBe(expected)
  })
})

describe('a union with a member that is not a string literal is shorter in the string DSL (#58)', () => {
  const values = Array.from({ length: 12 }, (_, i) => `v${i}`)
  const literals = values.map((value) => `'${value}'`)
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: ['string', 'null'], enum: Array.from({ length: 11 }, (_, i) => `v${i}`) },
      `"'v0' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5' | 'v6' | 'v7' | 'v8' | 'v9' | 'v10' | null"`,
    ],
    [
      { type: ['string', 'null'], enum: [...values, null] },
      `type("${literals.join(' | ')}").or("null")`,
    ],
    [{ type: ['string', 'null'], enum: values }, `type("${literals.join(' | ')}").or("null")`],
    [
      { anyOf: [{ type: 'string', enum: values }, { type: 'null' }] },
      `type.enumerated(${literals.join(',')},null)`,
    ],
    [
      { anyOf: [{ type: 'string' }, { type: 'string', enum: values }, { type: 'null' }] },
      `type("string | ${literals.slice(0, 11).join(' | ')}").or("'v11' | null")`,
    ],
    [
      { enum: [...values, 1] },
      'type.enumerated("v0","v1","v2","v3","v4","v5","v6","v7","v8","v9","v10","v11",1)',
    ],
    [
      { anyOf: [{ type: 'string', enum: ['a | b', 'c'] }, { type: 'null' }] },
      `"'a | b' | 'c' | null"`,
    ],
  ])('arktype(%o) → %s', (input, expected) => {
    expect(arktype(input)).toBe(expected)
  })
})

describe('an unevaluatedItems rest that is an expression stays an expression (#58)', () => {
  const literals = Array.from({ length: 12 }, (_, i) => `'v${i}'`)
  it.concurrent.each<[JSONSchema, string]>([
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        unevaluatedItems: { enum: [...Array.from({ length: 12 }, (_, i) => `v${i}`), null] },
      },
      'type([["string","?"],"...",type.enumerated("v0","v1","v2","v3","v4","v5","v6","v7","v8","v9","v10","v11",null).array()])',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        unevaluatedItems: {
          type: ['string', 'null'],
          enum: Array.from({ length: 12 }, (_, i) => `v${i}`),
        },
      },
      `type([["string","?"],"...",type("${literals.join(' | ')}").or("null").array()])`,
    ],
  ])('arktype(%o) → %s', (input, expected) => {
    expect(arktype(input)).toBe(expected)
  })
})

describe('arktype const of an int64 beyond 1e21', () => {
  it('spells the literal in digits', () => {
    expect(arktype({ type: 'integer', format: 'int64', const: 1e21 })).toBe(
      String.raw`type("bigint | number.integer").or(/^-?\d+$/).pipe((data) => globalThis.BigInt(data)).to("1000000000000000000000n")`,
    )
  })
})

describe('a quoted union that gets `[]` or `&` is combined at runtime (#66)', () => {
  it.each<[JSONSchema, boolean, string]>([
    [{ type: 'array', items: { enum: ['a', 'b'] } }, false, `type("'a' | 'b'").array()`],
    [{ type: 'array', items: { enum: ['a', 'b'] } }, true, `["'a' | 'b'","[]"]`],
    [
      { type: 'array', items: { type: ['string', 'null'] } },
      false,
      'type("string | null").array()',
    ],
    [
      { type: 'array', prefixItems: [{ type: 'string' }], unevaluatedItems: { enum: ['a', 'b'] } },
      false,
      `type([["string","?"],"...",["'a' | 'b'","[]"]])`,
    ],
    [
      {
        allOf: [
          { anyOf: [{ type: 'string' }, { type: 'number' }] },
          { type: ['string', 'number'] },
        ],
      },
      false,
      'type("string | number").and("string | number")',
    ],
    [{ type: 'array', items: { type: 'string' } }, false, '"string[]"'],
  ])('%o (in a scope: %s) → %s', (schema, isArktype, expected) => {
    expect(arktype(schema, 'Schema', isArktype)).toBe(expected)
  })
})

describe('an array inside a scope stays a definition the scope resolves (#72)', () => {
  it.each<[JSONSchema, string]>([
    [
      { type: 'array', prefixItems: [{ $ref: '#/$defs/A' }] },
      '[["ASchema","?"],"...","unknown[]"]',
    ],
    [
      { type: 'array', prefixItems: [{ $ref: '#/$defs/A' }], unevaluatedItems: { $ref: '#' } },
      '[["ASchema","?"],"...","Schema[]"]',
    ],
    // #432: the `$ref` the node names is read too, beside its own array.
    [
      { $ref: '#/$defs/List', type: 'array', items: { $ref: '#/$defs/A' } },
      '"ListSchema & ASchema[]"',
    ],
  ])('%o → %s', (schema, expected) => {
    expect(arktype(schema, 'Schema', true)).toBe(expected)
  })

  it('wraps a tuple outside a scope in type(...)', () => {
    expect(arktype({ type: 'array', prefixItems: [{ type: 'string' }] }, 'Schema', false)).toBe(
      'type([["string","?"],"...","unknown[]"])',
    )
  })
})

describe('a prefixItems tuple follows JSON Schema 2020-12 (#106)', () => {
  it.each<[JSONSchema, boolean, string]>([
    [
      { type: 'array', prefixItems: [{ $ref: '#/$defs/A' }], items: { type: 'number' } },
      true,
      '[["ASchema","?"],"...","number[]"]',
    ],
    [
      { type: 'array', prefixItems: [{ $ref: '#/$defs/A' }], items: false },
      true,
      '[["ASchema","?"]]',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        items: { type: 'number' },
        unevaluatedItems: false,
      },
      false,
      'type([["string","?"],"...","number[]"])',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ $ref: '#/$defs/A' }],
        unevaluatedItems: { type: 'boolean' },
        minItems: 3,
      },
      true,
      '[[["ASchema","?"],"...","boolean[]"],"&","unknown[] >= 3"]',
    ],
    [
      { type: 'array', prefixItems: [{ type: 'string' }], uniqueItems: true },
      false,
      // The rest takes any value, an object or an array included, compared by content (#641).
      'type([["string","?"],"...","unknown[]"]).narrow((data: unknown[]) => ((elements: readonly unknown[]) => { const isPlain = (value: object) => { const proto = globalThis.Object.getPrototypeOf(value); return proto === globalThis.Object.prototype || proto === null }; const equal = (a: unknown, b: unknown): boolean => a === b || (typeof a === \'object\' && typeof b === \'object\' && a !== null && b !== null && (globalThis.Array.isArray(a) ? globalThis.Array.isArray(b) && a.length === b.length && a.every((element, i) => equal(element, b[i])) : !globalThis.Array.isArray(b) && isPlain(a) && isPlain(b) && globalThis.Object.keys(a).length === globalThis.Object.keys(b).length && globalThis.Object.keys(a).every((key) => globalThis.Object.hasOwn(b, key) && equal(globalThis.Reflect.get(a, key), globalThis.Reflect.get(b, key))))); return elements.every((element, i) => elements.findIndex((other) => equal(element, other)) === i) })(data))',
    ],
  ])('%o (in a scope: %s) → %s', (schema, isArktype, expected) => {
    expect(arktype(schema, 'Schema', isArktype)).toBe(expected)
  })

  it('checks contains beside prefixItems', () => {
    expect(
      arktype({ type: 'array', prefixItems: [{ type: 'string' }], contains: { const: 1 } }),
    ).toBe(
      'type([["string","?"],"...","unknown[]"]).narrow((data: unknown[]) => data.some((item) => type("1").allows(item)))',
    )
  })

  it('reads a wire tuple through the scope', () => {
    const schema: JSONSchema = { type: 'array', prefixItems: [{ $ref: '#/$defs/A' }] }
    expect(arktype(schema, 'Schema', true, { paramIn: 'query' })).toBe(
      '[["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>",[["ASchema","?"],"...","unknown[]"]]',
    )
  })
})

describe('the elements after a prefixItems tuple (#106 review)', () => {
  it.each<[JSONSchema, boolean, string]>([
    [
      { type: 'array', prefixItems: [{ type: 'string' }], items: true, unevaluatedItems: false },
      false,
      'type([["string","?"],"...","unknown[]"])',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        items: { type: 'number' },
        'x-unevaluatedItems-message': 'no extras',
      },
      false,
      'type([["string","?"],"...","number[]"])',
    ],
    [
      { type: 'array', prefixItems: [{ type: 'string' }], unevaluatedItems: false, minItems: 2 },
      false,
      'type([["string","?"]]).narrow((data: unknown[], ctx) => data.length >= 2 || ctx.reject({ code: "minLength", rule: 2 }))',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ $ref: '#/$defs/A' }],
        contains: { const: 1 },
        unevaluatedItems: { type: 'boolean' },
      },
      true,
      '[[["ASchema","?"],"...",["1 | boolean","[]"]],":",(data: unknown[]): boolean => data.some((item) => $.type("1").allows(item))]',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        contains: { const: 1 },
        unevaluatedItems: false,
      },
      false,
      'type([["string","?"],"...","1[]"]).narrow((data: unknown[]) => data.some((item) => type("1").allows(item)))',
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        contains: { const: 1 },
        unevaluatedItems: true,
      },
      false,
      'type([["string","?"],"...","unknown[]"]).narrow((data: unknown[]) => data.some((item) => type("1").allows(item)))',
    ],
  ])('%o (in a scope: %s) → %s', (schema, isArktype, expected) => {
    expect(arktype(schema, 'Schema', isArktype)).toBe(expected)
  })

  it('checks a transforming rest beside contains in a narrow, which ArkType can union', () => {
    const schema: JSONSchema = {
      type: 'array',
      prefixItems: [{ type: 'string' }],
      contains: { const: 1 },
      unevaluatedItems: { type: 'integer', format: 'int64' },
    }
    const out = arktype(schema, 'Schema')
    expect(out.startsWith('type([["string","?"],"...","unknown[]"])')).toBe(true)
    expect(out).toBe(
      'type([["string","?"],"...","unknown[]"]).narrow((data: unknown[]) => data.some((item) => type("1").allows(item))).narrow((data: unknown[]) => data.slice(1).every((item) => type("1").allows(item) || type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n)).allows(item)))',
    )
  })

  it('keeps a keyword-only wire union branch out of the scope', () => {
    const schema: JSONSchema = { anyOf: [{ type: 'integer' }, { type: 'string' }] }
    const out = arktype(schema, 'Schema', true, { paramIn: 'query' })
    expect(out).toBe(
      'type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type("string")]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") })',
    )
  })

  it('reaches a scoped wire array in a wire union through the scope', () => {
    const schema: JSONSchema = {
      anyOf: [{ type: 'integer' }, { type: 'array', items: { $ref: '#/$defs/A' } }],
    }
    const out = arktype(schema, 'Schema', true, { paramIn: 'query' })
    expect(out).toBe(
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),$.type([["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>","ASchema[]"])]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    )
  })

  it('builds the scoped branches of a wire union once, on the first read', () => {
    const schema: JSONSchema = {
      anyOf: [{ type: 'integer' }, { type: 'array', items: { $ref: '#/$defs/A' } }],
    }
    const out = arktype(schema, 'Schema', true, { paramIn: 'query' })
    expect(
      out.startsWith(
        '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [',
      ),
    ).toBe(true)
    expect(out).toBe(
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),$.type([["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>","ASchema[]"])]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    )
  })
})

describe('arktype wire arrays and item keywords (#155)', () => {
  it.each<[JSONSchema, boolean, string]>([
    [{ type: 'array', items: false }, false, 'type([])'],
    [{ type: 'array', items: false }, true, '[]'],
    [
      { type: 'array', items: false, minItems: 1 },
      false,
      'type([]).narrow((data: unknown[], ctx) => data.length >= 1 || ctx.reject({ code: "minLength", rule: 1 }))',
    ],
    [{ type: 'array', unevaluatedItems: { type: 'string' } }, false, '"string[]"'],
    [{ type: 'array', unevaluatedItems: { $ref: '#/$defs/A' } }, true, '"ASchema[]"'],
    [{ type: 'array', unevaluatedItems: false }, false, 'type([])'],
  ])('%o (in a scope: %s) → %s', (schema, isArktype, expected) => {
    expect(arktype(schema, 'Schema', isArktype)).toBe(expected)
  })

  // A draft 2019-09 `items` list is a prefix tuple, as `prefixItems` is (#242).
  it.each<[JSONSchema, string]>([
    [
      { type: 'array', items: [{ type: 'string' }], unevaluatedItems: false },
      'type([["string","?"]])',
    ],
    [
      { type: 'array', items: [{ type: 'string' }], unevaluatedItems: { type: 'number' } },
      'type([["string","?"],"...","number[]"])',
    ],
    [
      { type: 'array', items: [{ type: 'string' }], additionalItems: { type: 'number' } },
      'type([["string","?"],"...","number[]"])',
    ],
    [
      {
        type: 'array',
        items: [{ type: 'string' }],
        additionalItems: { type: 'number' },
        unevaluatedItems: false,
      },
      'type([["string","?"],"...","number[]"])',
    ],
    [{ type: 'array', items: [{ type: 'string' }] }, 'type([["string","?"],"...","unknown[]"])'],
    [
      {
        type: 'array',
        items: [{ type: 'string' }],
        contains: { const: 1 },
        unevaluatedItems: false,
      },
      'type([["string","?"]]).narrow((data: unknown[]) => data.some((item) => type("1").allows(item)))',
    ],
  ])('reads a list-form items as a prefix: %o → %s', (schema, expected) => {
    expect(arktype(schema, 'Schema')).toBe(expected)
  })

  it('puts the null of a nullable wire array inside the pipe target', () => {
    expect(
      arktype({ type: ['array', 'null'], items: { type: 'string' } }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'type("unknown").pipe((data)=>(data===\'null\'?null:data),type("unknown").pipe((data)=>(data===undefined||data===null||globalThis.Array.isArray(data)?data:[data])).to("string[] | null"))',
    )
  })

  it('reads the null text and the serialization of a scoped wire array in definition syntax', () => {
    expect(
      arktype({ type: ['array', 'null'], items: { $ref: '#/$defs/A' } }, 'Schema', true, {
        paramIn: 'query',
        explode: false,
      }),
    ).toBe(
      '[[["unknown","=>",(data)=>(data===\'null\'?null:data)],"|>",["unknown","=>",(data)=>{if(typeof data!==\'string\')return data;const text=data;return (text===\'\'?[]:text.split(","))}]],"|>",[["unknown","=>",(data)=>(data===\'null\'?null:data)],"|>",[["unknown","=>",(data)=>(data===undefined||data===null||globalThis.Array.isArray(data)?data:[data])],"|>","ASchema[] | null"]]]',
    )
  })
})

describe('ArkType keys beside an allOf (#175)', () => {
  it('checks a pattern that needs u in a narrow built with a constructor', () => {
    const out = arktype({
      allOf: [{ type: 'object' }],
      patternProperties: { '^\\p{L}+$': { type: 'number' } },
    })
    expect(out).toBe(
      'type(type(type(type(type(type(type("string").or("number")).or("boolean")).or("null")).or("unknown[]")).or("bigint")).or(type({}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key) || type("number").allows(value)))(undefined)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))).and(type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))))',
    )
  })

  it('does not escape a slash the pattern already escapes', () => {
    const out = arktype({
      allOf: [{ type: 'object' }],
      patternProperties: { '^a\\/b$': { type: 'string' } },
      // Read beside the `allOf`, as an index signature (#179 splits it off otherwise; `true`
      // or `{}` no longer keeps it beside, #285).
      unevaluatedProperties: { type: 'string' },
    })
    expect(out).toBe(
      'type(type(type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).and({"[/^a\\\\/b$/]":"string"})).and({"[/^(?![\\\\s\\\\S]*?(?:^a\\\\/b$))/]":"string"})',
    )
  })
})

describe('evaluated patterns with numbered backreferences (#259)', () => {
  it.concurrent.each<[string, boolean]>([
    ['^(a)\\1$', true],
    ['^a\\\\1$', false],
    ['^a$', false],
    ['^(?<x>a)\\k<x>$', true],
    ['^(?<=a)b$', false],
  ])('%s is checked on its own: %s', (pattern, isOwn) => {
    const out = arktype(
      {
        allOf: [{ type: 'object' }],
        patternProperties: { [pattern]: { type: 'number' }, '^z$': { type: 'number' } },
        unevaluatedProperties: false,
      },
      'Schema',
      false,
    )
    expect(out.includes('expected:"removed"')).toBe(isOwn)
  })
})

describe('wire unions and objects in a scope (#242)', () => {
  it('leaves the null of a wire union member to that member', () => {
    for (const [isArktype, expected] of [
      [
        false,
        'type("unknown").pipe((data)=>(data===\'null\'?null:data),type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data)),type("unknown").pipe((data)=>(data===\'null\'?null:data),type("null").brand("N"))]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }))',
      ],
      [
        true,
        'type("unknown").pipe((data)=>(data===\'null\'?null:data),(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data)),$.type([["unknown","=>",(data)=>(data===\'null\'?null:data)],"|>",() => $.type("null").brand("N")])]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })())',
      ],
    ] as const) {
      const out = arktype(
        { oneOf: [{ type: 'integer' }, { type: 'boolean' }, { type: 'null', 'x-brand': 'N' }] },
        'Schema',
        isArktype,
        { paramIn: 'query' },
      )
      expect(out).toBe(expected)
    }
  })

  it.each<[JSONSchema]>([
    [{ type: ['integer', 'boolean', 'null'] }],
    [{ anyOf: [{ type: 'integer' }, { type: 'boolean' }], nullable: true }],
  ])('takes null inside a nullable wire union: %o', (schema) => {
    for (const isArktype of [false, true]) {
      const out = arktype(schema, 'Schema', isArktype, { paramIn: 'query' })
      expect(out).toBe(
        'type("unknown").pipe((data)=>(data===\'null\'?null:data),type("unknown").pipe((data, ctx) => { if (data === null) return null; for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }))',
      )
    }
  })

  it('takes null beside a referenced node whose union is not emitted', () => {
    const out = arktype({ $ref: '#/$defs/X', anyOf: [{ type: 'null' }] }, 'Schema', true, {
      paramIn: 'query',
    })
    expect(out).toBe('[["unknown","=>",(data)=>(data===\'null\'?null:data)],"|>","XSchema | null"]')
  })

  it('holds a wire oneOf to its own members, not a sibling anyOf', () => {
    const out = arktype(
      {
        oneOf: [{ type: 'integer' }, { type: 'boolean' }],
        anyOf: [{ type: 'null' }, { type: 'integer' }],
      },
      'Schema',
      false,
      { paramIn: 'query' },
    )
    expect(out).toBe(
      'type("unknown").pipe((data)=>(data===\'null\'?null:data),type("unknown").pipe((data, ctx) => { for (const branch of [type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }),type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))]) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }))',
    )
  })

  it('reaches a quoted alias in a scoped wire union through the scope', () => {
    const out = arktype({ anyOf: [{ $ref: '#/$defs/A' }, { type: 'integer' }] }, 'Schema', true, {
      paramIn: 'query',
    })
    expect(out).toBe(
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [$.type("ASchema"),type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") })]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    )
  })

  it.each<[JSONSchema, boolean]>([
    [{ anyOf: [{ enum: ['a', 'b'] }, { type: 'integer' }] }, false],
    [{ anyOf: [{ $ref: '#/$defs/A', nullable: true }, { type: 'integer' }] }, true],
  ])(
    'reaches a quoted definition through the scope only when it may name an alias: %o',
    (schema, isScoped) => {
      const out = arktype(schema, 'Schema', true, { paramIn: 'query' })
      expect(out.includes('$.type(')).toBe(isScoped)
    },
  )

  it('reaches a scoped wire object with an Object.prototype name through the scope', () => {
    const out = arktype(
      {
        type: 'object',
        properties: { constructor: { type: 'string' as const }, t: { $ref: '#/$defs/Tag' } },
      },
      'Schema',
      true,
      { paramIn: 'query' },
    )
    expect(out.startsWith('() => $.type([["object","=>",')).toBe(true)
    expect(out.endsWith('"t?":"TagSchema"}]).pipe((data) => ({ ...data }))')).toBe(true)
    expect(out).toBe(
      '() => $.type([["object","=>",(data)=>(typeof data==="object"&&data!==null&&!globalThis.Array.isArray(data)?globalThis.Object.assign(globalThis.Object.create(null),data):data)],"|>",{"constructor?":"string","t?":"TagSchema"}]).pipe((data) => ({ ...data }))',
    )
  })

  it.each<[JSONSchema, string]>([
    [
      { type: ['array', 'null'], items: { $ref: '#/$defs/Tag' }, 'x-brand': 'B' },
      '[["unknown","=>",(data)=>(data===\'null\'?null:data)],"|>",() => $.type([["unknown","=>",(data)=>(data===undefined||data===null||globalThis.Array.isArray(data)?data:[data])],"|>","TagSchema[] | null"]).brand("B")]',
    ],
    [
      { type: 'array', items: { $ref: '#/$defs/Tag' }, 'x-readonly': true },
      '() => $.type([["unknown","=>",(data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])],"|>","TagSchema[]"]).readonly()',
    ],
  ])(
    'reaches a branded or readonly scoped wire array through the scope: %o',
    (schema, expected) => {
      const out = arktype(schema, 'Schema', true, { paramIn: 'query' })
      expect(out).toBe(expected)
    },
  )
})

describe('readonly in a scope and beside null (#285)', () => {
  it('reaches a readonly scoped object through the scope', () => {
    const out = arktype({ type: 'object', properties: { a: { $ref: '#/$defs/A' } } }, 'R', true, {
      readonly: true,
    })
    expect(out.startsWith('() => $.type(')).toBe(true)
    expect(out.endsWith('.readonly()')).toBe(true)
  })

  it('makes a nullable x-readonly array readonly before null joins it', () => {
    expect(
      arktype({ type: ['array', 'null'], items: { type: 'string' }, 'x-readonly': true }),
    ).toBe('type("string[]").readonly().or("null")')
  })
})

describe('readonly before null, and empty unevaluatedProperties beside a combinator (#322 review)', () => {
  it('makes a nullable object readonly before null joins it under the readonly option', () => {
    const out = arktype(
      { type: ['object', 'null'], properties: { a: { type: 'string' } } },
      'Schema',
      false,
      { readonly: true },
    )
    expect(out).toBe(
      'type(type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).readonly()).or("null")',
    )
    expect(out.endsWith('.readonly()')).toBe(false)
  })

  it('appends readonly to a scope thunk as it is', () => {
    const out = arktype(
      { type: 'object', properties: { a: { $ref: '#/$defs/A' } }, 'x-brand': 'B' },
      'Schema',
      true,
      { readonly: true },
    )
    expect(out).toBe(
      '() => $.type([{"a?":"ASchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]).readonly().brand("B")',
    )
  })

  it('applies the keywords beside a combinator with unevaluatedProperties: {}', () => {
    const out = arktype({
      allOf: [{ type: 'object' }],
      properties: { a: { type: 'string' } },
      required: ['a'],
      unevaluatedProperties: {},
    })
    expect(out).toBe(
      'type(type(type(type(type(type(type("string").or("number")).or("boolean")).or("null")).or("unknown[]")).or("bigint")).or(type({a:"string"}))).and(type(type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).and({"[/^/]":"unknown"}))',
    )
  })
})

describe('readonly option beside x-readonly (#322 review)', () => {
  it('appends readonly once', () => {
    const out = arktype(
      { type: 'object', properties: { a: { $ref: '#/$defs/A' } }, 'x-readonly': true },
      'Schema',
      true,
      { readonly: true },
    )
    expect(out).toBe(
      '() => $.type([{"a?":"ASchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]).readonly()',
    )
  })
})

describe('array guard beside untyped members, and shadowed globals (#320)', () => {
  it('guards a typed object whose fields sit in an untyped allOf member', () => {
    expect(arktype({ type: 'object', allOf: [{ properties: { a: { type: 'string' } } }] })).toBe(
      'type(type({"a?":"string"})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })

  it('guards a typed object whose untyped anyOf members hold the fields', () => {
    expect(
      arktype({
        type: 'object',
        anyOf: [
          { properties: { a: { type: 'string' } } },
          { properties: { b: { type: 'number' } } },
        ],
      }),
    ).toBe(
      'type(type(type({"a?":"string"})).or(type({"b?":"number"}))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })

  it('leaves a node that also takes a string unguarded', () => {
    expect(
      arktype({ type: ['object', 'string'], anyOf: [{ type: 'string' }, { properties: {} }] }),
    ).toBe('type("string").or(type({}))')
  })

  it('reads Object through globalThis in generated checks', () => {
    const out = arktype({ type: 'object', properties: { a: {} }, minProperties: 1 })
    expect(out).toBe(
      'type({"a?":"unknown"}).narrow((data) => globalThis.Object.keys(data).length >= 1).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })
})

describe('#338 review', () => {
  it('guards a union when only some members are typed object', () => {
    expect(
      arktype({
        type: 'object',
        anyOf: [
          { type: 'object', properties: { a: { type: 'string' } } },
          { properties: { b: { type: 'number' } } },
        ],
      }),
    ).toBe(
      'type(type(type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or(type({"b?":"number"}))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })

  it('keeps the description outside the guarded union', () => {
    const out = arktype({
      type: 'object',
      description: 'A thing',
      anyOf: [{ properties: { a: { type: 'string' } } }],
    })
    expect(out.endsWith('.describe("A thing")')).toBe(true)
  })

  it('reads Object.values through globalThis', () => {
    expect(
      arktype({ type: 'object', minProperties: 1, additionalProperties: { type: 'string' } }),
    ).toBe(
      'type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).narrow((data) => globalThis.Object.values(data).every((value) => type("string").allows(value))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })
})

describe('#338 review, round 2', () => {
  const allOf: JSONSchema[] = [{ properties: { a: { type: 'string' } } }]
  it.each<[JSONSchema, string]>([
    [
      { type: 'object', nullable: true, allOf },
      'type(type(type({"a?":"string"})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or("null")',
    ],
    [
      { type: ['object', 'null'], allOf },
      'type(type(type({"a?":"string"})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))).or("null")',
    ],
    [
      { type: ['object'], allOf },
      'type(type({"a?":"string"})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', allOf: [...allOf, { type: ['object', 'array'] }] },
      'type(type(type({"a?":"string"})).and("unknown[]")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])('guards %j', (schema, expected) => {
    expect(arktype(schema)).toBe(expected)
  })
})

describe('narrow message fallbacks (#344)', () => {
  it('treats an empty array message as none', () => {
    const out = arktype({
      type: 'array',
      minItems: 2,
      maxItems: 5,
      'x-minItems-message': '',
      'x-maxItems-message': 'too many',
    })
    expect(out).toBe(
      'type("unknown[]").narrow((data: unknown[], ctx) => data.length >= 2 || ctx.reject({ code: "minLength", rule: 2 })).narrow((data: unknown[], ctx) => data.length <= 5 || ctx.mustBe("too many"))',
    )
  })

  it('treats an empty string length message as none, and skips the required message', () => {
    const out = arktype({
      type: 'string',
      minLength: 3,
      'x-minLength-message': '',
      'x-required-message': 'name is required',
    })
    expect(out).toBe(
      'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 3 || ctx.reject({ code: "minLength", rule: 3, actual: globalThis.String(globalThis.Array.from(data).length) })).describe("name is required")',
    )
  })

  it('reads per-keyword messages on a bigint', () => {
    expect(
      arktype({ type: 'integer', format: 'int64', minimum: 1, 'x-minimum-message': 'too small' }),
    ).toBe(
      'type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n)).narrow((data, ctx) => data >= 1n || ctx.mustBe("too small"))',
    )
  })

  it('treats an empty x-error-message on a fractional step as none', () => {
    expect(arktype({ type: 'number', multipleOf: 0.1, 'x-error-message': '' })).toBe(
      'type("number").narrow((data, ctx) => ((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(data / 0.1) || ctx.reject({ code: "divisor", rule: 0.1 }))',
    )
  })
})

describe('#346 review', () => {
  it('keeps the required message in describe when x-error-message is empty', () => {
    expect(
      arktype({ type: 'string', minLength: 3, 'x-error-message': '', 'x-required-message': 'req' }),
    ).toBe(
      'type("string").narrow((data, ctx) => globalThis.Array.from(data).length >= 3 || ctx.reject({ code: "minLength", rule: 3, actual: globalThis.String(globalThis.Array.from(data).length) })).describe("req")',
    )
  })

  it('reads x-error-message for a fixed string length', () => {
    expect(arktype({ type: 'string', minLength: 3, maxLength: 3, 'x-error-message': 'bad' })).toBe(
      'type("string").narrow((data, ctx) => globalThis.Array.from(data).length === 3 || ctx.mustBe("bad")).describe("bad")',
    )
  })

  it('reads x-error-message for the int64 range', () => {
    expect(
      arktype({ type: 'integer', format: 'int64', minimum: 1, 'x-error-message': 'bad' }),
    ).toBe(
      'type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data, ctx) => (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe("bad")).narrow((data, ctx) => data >= 1n || ctx.mustBe("bad")).describe("bad")',
    )
  })
})

describe('remaining empty messages and the array fallback (#347)', () => {
  it('drops an empty x-error-message on an untyped object-key check', () => {
    expect(arktype({ minProperties: 1, 'x-error-message': '' })).toBe(
      'type("unknown").narrow((data) => typeof data !== \'object\' || data === null || globalThis.Array.isArray(data) || type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).allows(data))',
    )
  })

  it('writes no empty describe for an empty x-items-message', () => {
    expect(arktype({ type: 'array', items: { type: 'string' }, 'x-items-message': '' })).toBe(
      '"string[]"',
    )
  })

  it('falls back to x-error-message for an array bound', () => {
    expect(
      arktype({
        type: 'array',
        minItems: 2,
        maxItems: 5,
        'x-maxItems-message': 'too many',
        'x-error-message': 'bad',
      }),
    ).toBe(
      'type("unknown[]").narrow((data: unknown[], ctx) => data.length >= 2 || ctx.mustBe("bad")).narrow((data: unknown[], ctx) => data.length <= 5 || ctx.mustBe("too many")).describe("bad")',
    )
  })

  it('lets x-error-message through an empty const message', () => {
    expect(arktype({ const: 'a', 'x-const-message': '', 'x-error-message': 'bad' })).toBe(
      'type("\'a\'").describe("bad")',
    )
  })
})

describe('#349 review', () => {
  it('reports x-error-message for an array bound when it is the only message', () => {
    expect(arktype({ type: 'array', minItems: 2, 'x-error-message': 'bad' })).toBe(
      'type("unknown[]").narrow((data: unknown[], ctx) => data.length >= 2 || ctx.mustBe("bad")).describe("bad")',
    )
  })

  it('reports x-error-message for uniqueItems', () => {
    expect(arktype({ type: 'array', uniqueItems: true, 'x-error-message': 'bad' })).toBe(
      'type("unknown[]").narrow((data: unknown[], ctx) => ((elements: readonly unknown[]) => { const isPlain = (value: object) => { const proto = globalThis.Object.getPrototypeOf(value); return proto === globalThis.Object.prototype || proto === null }; const equal = (a: unknown, b: unknown): boolean => a === b || (typeof a === \'object\' && typeof b === \'object\' && a !== null && b !== null && (globalThis.Array.isArray(a) ? globalThis.Array.isArray(b) && a.length === b.length && a.every((element, i) => equal(element, b[i])) : !globalThis.Array.isArray(b) && isPlain(a) && isPlain(b) && globalThis.Object.keys(a).length === globalThis.Object.keys(b).length && globalThis.Object.keys(a).every((key) => globalThis.Object.hasOwn(b, key) && equal(globalThis.Reflect.get(a, key), globalThis.Reflect.get(b, key))))); return elements.every((element, i) => elements.findIndex((other) => equal(element, other)) === i) })(data) || ctx.mustBe("bad")).describe("bad")',
    )
  })
})

describe('Date in a scope and in Effect allOf merges (#353)', () => {
  it('checks a date instance through the global constructor in a scope', () => {
    expect(arktype({ type: 'date' }, 'Schema', true)).toBe('["instanceof",globalThis.Date]')
    expect(arktype({ type: 'date' })).toBe('"Date"')
  })
})

describe('object bounds and empty messages (#350)', () => {
  it.each([
    [
      'minProperties',
      'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).length >= 1 || ctx.mustBe("bad")).describe("bad")',
    ],
    [
      'maxProperties',
      'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).length <= 1 || ctx.mustBe("bad")).describe("bad")',
    ],
  ] as const)('falls back to x-error-message for %s on a typed object', (keyword, expected) => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        [keyword]: 1,
        'x-error-message': 'bad',
      }),
    ).toBe(expected)
  })

  it('falls back to x-error-message for patternProperties and propertyNames', () => {
    const out = arktype({
      type: 'object',
      properties: { a: { type: 'string' } },
      required: ['a'],
      patternProperties: { '^x-': { type: 'string' } },
      propertyNames: { maxLength: 5 },
      'x-error-message': 'bad',
    })
    expect(out.match(/ctx\.mustBe\("bad"\)/g)?.length).toBe(2)
  })

  it('prefers the keyword message, and reads an empty one as none', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        minProperties: 1,
        'x-minProperties-message': 'few',
        'x-error-message': 'bad',
      }),
    ).toBe(
      'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).length >= 1 || ctx.mustBe("few")).describe("bad")',
    )
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        minProperties: 1,
        'x-minProperties-message': '',
        'x-error-message': 'bad',
      }),
    ).toBe(
      'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).length >= 1 || ctx.mustBe("bad")).describe("bad")',
    )
  })

  it('writes no empty describe for an empty x-properties-message', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        'x-properties-message': '',
      }),
    ).toBe('type({a:"string"})')
  })

  it('adds no extra-keys narrow for an empty x-additionalProperties-message', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        additionalProperties: false,
        'x-additionalProperties-message': '',
      }),
    ).toBe(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        additionalProperties: false,
      }),
    )
  })

  it('describes a non-array with x-error-message', () => {
    expect(arktype({ type: 'array', items: { type: 'string' }, 'x-error-message': 'bad' })).toBe(
      'type("string[]").describe("bad")',
    )
  })

  it('keeps x-items-message ahead of x-error-message', () => {
    const out = arktype({
      type: 'array',
      items: { type: 'string' },
      'x-items-message': 'items',
      'x-error-message': 'bad',
    })
    expect(out).toBe('type("string[]").describe("items")')
  })

  it('falls back to x-error-message for the unevaluated-items narrow', () => {
    expect(
      arktype(
        {
          type: 'array',
          prefixItems: [{ type: 'string' }],
          contains: { type: 'number', 'x-pipe': '.pipe((n) => n)' },
          unevaluatedItems: false,
          'x-error-message': 'bad',
        },
        'Schema',
        false,
        { unsafeCodeExtensions: true },
      ),
    ).toBe(
      'type([["string","?"],"...","unknown[]"]).narrow((data: unknown[], ctx) => data.some((item) => type("number").pipe((n) => n).allows(item)) || ctx.mustBe("bad")).narrow((data: unknown[], ctx) => data.slice(1).every((item) => type("number").pipe((n) => n).allows(item)) || ctx.mustBe("bad")).describe("bad")',
    )
  })

  it('keeps an array message ahead of an OpenAPI description (#359 review)', () => {
    const out = arktype({
      type: 'array',
      items: { type: 'string' },
      description: 'Tags',
      'x-error-message': 'bad',
    })
    expect(out).toBe('type("string[]").describe("bad")')
    expect(arktype({ type: 'array', items: { type: 'string' }, description: 'Tags' })).toBe(
      'type("string[]").describe("Tags")',
    )
  })

  it('falls back to x-error-message for the extra-keys narrows (#359 review)', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        patternProperties: { '^x-': { type: 'string' } },
        additionalProperties: false,
        'x-patternProperties-message': 'pattern',
        'x-error-message': 'bad',
      }).match(/ctx\.mustBe\("bad"\)/g)?.length,
    ).toBe(1)
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        unevaluatedProperties: false,
        'x-error-message': 'bad',
      }),
    ).toBe(
      'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("bad")).describe("bad")',
    )
  })

  it('keeps a tuple x-prefixItems-message ahead of x-error-message (#359 review)', () => {
    const out = arktype({
      type: 'array',
      prefixItems: [{ type: 'string' }, { type: 'number' }],
      description: 'Pair',
      'x-prefixItems-message': 'pfx',
      'x-error-message': 'bad',
    })
    expect(out).toBe('type([["string","?"],["number","?"],"...","unknown[]"]).describe("pfx")')
  })
})

describe('File in a scope (#356)', () => {
  it('checks a binary string through the global constructor in a scope', () => {
    expect(arktype({ type: 'string', format: 'binary' }, 'Schema', true)).toBe(
      '["instanceof",globalThis.File]',
    )
    expect(arktype({ type: 'string', format: 'binary' })).toBe('"File"')
  })

  it('keeps a described binary string a runtime type in a scope', () => {
    expect(
      arktype({ type: 'string', format: 'binary', 'x-error-message': 'a file' }, 'Schema', true),
    ).toBe('type(["instanceof",globalThis.File]).describe("a file")')
  })
})

describe('extra-keys and object messages (#361)', () => {
  const closed: JSONSchema = {
    type: 'object',
    properties: { a: { type: 'string' } },
    required: ['a'],
    additionalProperties: false,
  }

  it.each([
    [
      'x-additionalProperties-message',
      'extra',
      'type({a:"string"}).and(type("object").narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("extra")))',
    ],
    [
      'x-error-message',
      'bad',
      'type({a:"string"}).and(type("object").narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("bad"))).describe("bad")',
    ],
  ] as const)('refuses extra keys in a narrow carrying %s', (keyword, text, expected) => {
    const out = arktype({ ...closed, [keyword]: text })
    expect(out).toBe(expected)
  })

  it('keeps ArkType rejecting extra keys without a message', () => {
    expect(arktype(closed)).toBe('type({a:"string","+":"reject"})')
  })

  it('keeps x-properties-message ahead of an OpenAPI description', () => {
    const out = arktype({ ...closed, description: 'Desc', 'x-properties-message': 'props' })
    expect(out).toBe('type({a:"string","+":"reject"}).describe("props")')
    expect(arktype({ ...closed, description: 'Desc' })).toBe(
      'type({a:"string","+":"reject"}).describe("Desc")',
    )
  })

  it.each<[JSONSchema, string]>([
    [
      { type: 'object', additionalProperties: { type: 'string' } },
      'type({"[string]":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("m")',
    ],
    [
      { type: 'object' },
      'type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("m")',
    ],
    [{ additionalProperties: { type: 'string' } }, 'type({"[string]":"string"}).describe("m")'],
  ])(
    'describes an object with no properties by x-properties-message: %j (#367 review)',
    (base, expected) => {
      const out = arktype({ ...base, description: 'D', 'x-properties-message': 'm' })
      expect(out).toBe(expected)
    },
  )
})

describe('closed objects and untyped object messages (#369)', () => {
  it('refuses an undeclared required key with or without a message', () => {
    const closed: JSONSchema = {
      type: 'object',
      properties: { a: { type: 'string' } },
      required: ['a', 'b'],
      additionalProperties: false,
    }
    const bare = arktype(closed)
    expect(bare).toBe(
      'type({a:"string",b:"unknown"}).and(type("object").narrow((data) => globalThis.Object.keys(data).every((key) => ["a"].includes(key))))',
    )
    expect(arktype({ ...closed, 'x-error-message': 'm' })).toBe(
      'type({a:"string",b:"unknown"}).and(type("object").narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("m"))).describe("m")',
    )
  })

  it('keeps "+":"reject" when every required key is declared', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        required: ['a'],
        additionalProperties: false,
      }),
    ).toBe('type({a:"string","+":"reject"})')
  })

  it('reports x-properties-message on an untyped key check, ahead of the description', () => {
    const out = arktype({ minProperties: 1, description: 'D', 'x-properties-message': 'm' })
    expect(out).toBe(
      'type("unknown").narrow((data, ctx) => typeof data !== \'object\' || data === null || globalThis.Array.isArray(data) || type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("m").allows(data) || ctx.mustBe("m"))',
    )
  })
})

describe('#217: an enum of strings and numbers on the wire', () => {
  it('reads each text as its member', () => {
    expect(
      arktype({ type: 'string', enum: ['none', 1, 2, 'latest'], default: 1 }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'type("string").pipe((data) => data==="1"?1:data==="2"?2:data).to("\'none\' | 1 | 2 | \'latest\'")',
    )
  })
})

describe('#407: a 64-bit enum of strings and numbers on the wire', () => {
  it.each<[JSONSchema, string]>([
    // Each number text reads as the bigint its literal holds.
    [
      { type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2] },
      'type("string").pipe((data) => data==="-1"?-1n:data==="2"?2n:data).to("\'none\' | -1n | 2n")',
    ],
    [
      { type: ['string', 'integer', 'boolean'], format: 'uint64', enum: ['all', 0, true] },
      'type("string").pipe((data) => data==="0"?0n:data==="true"?true:data).to("\'all\' | 0n | true")',
    ],
  ])('arktype(%o) -> %s', (schema, expected) => {
    expect(arktype(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

// #428: an `allOf` member with `x-coerce: false` reads the number there, on the wire too.
describe('an allOf member with x-coerce: false on the string wire', () => {
  it.each<[JSONSchema, string]>([
    [{ allOf: [{ type: 'integer', 'x-coerce': false }] }, '"number.integer"'],
    [{ allOf: [{ type: 'integer', 'x-coerce': false }, { minimum: 1 }] }, '"number.integer >= 1"'],
    [{ allOf: [{ type: 'number', 'x-coerce': false }] }, '"number"'],
  ])('%o → %s', (schema, expected) => {
    expect(arktype(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })

  it('still reads text when no member says otherwise', () => {
    expect(
      arktype({ allOf: [{ type: 'integer' }, { minimum: 1 }] }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1")',
    )
  })
})

// #430: a `$ref` member's alias hides the morph its definition reads the wire through.
describe('a wire union whose morph members sit behind $refs', () => {
  const definitions = {
    Num: { const: 1 },
    One: { const: '1' },
    Word: { type: 'string', minLength: 3 },
  } satisfies { [name: string]: JSONSchema }
  const emit = (schema: JSONSchema, options?: EmitOptions) =>
    arktype(schema, 'Schema', true, { paramIn: 'query', definitions, ...options })

  it.each<[JSONSchema, string]>([
    [
      { anyOf: [{ const: '1' }, { $ref: '#/$defs/Num' }] },
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [type("\'1\'"),$.type("NumSchema")]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    ],
    [
      { anyOf: [{ $ref: '#/$defs/One' }, { $ref: '#/$defs/Num' }] },
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [$.type("OneSchema"),$.type("NumSchema")]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    ],
    [
      { oneOf: [{ $ref: '#/$defs/One' }, { $ref: '#/$defs/Num' }] },
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [$.type("OneSchema"),$.type("NumSchema")]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    ],
    // A definition not at hand may hold a morph.
    [
      { anyOf: [{ const: '1' }, { $ref: '#/$defs/Missing' }] },
      '(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [type("\'1\'"),$.type("MissingSchema")]; for (const branch of branches) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error("one of the members") }) })()',
    ],
  ])('%o is read in member order', (schema, expected) => {
    expect(emit(schema)).toBe(expected)
  })

  it('stays a plain union when every definition takes the text as it is', () => {
    expect(emit({ anyOf: [{ $ref: '#/$defs/One' }, { $ref: '#/$defs/Word' }] })).toBe(
      '"OneSchema | WordSchema"',
    )
  })

  it('stays a plain union off the wire', () => {
    expect(
      arktype({ anyOf: [{ const: '1' }, { $ref: '#/$defs/Num' }] }, 'Schema', true, {
        definitions,
      }),
    ).toBe('"\'1\' | NumSchema"')
  })
})

describe('x-properties-message beside a combinator (#368)', () => {
  const base: JSONSchema = {
    type: 'object',
    properties: { a: { type: 'string' } },
    description: 'D',
    'x-properties-message': 'P',
  }
  const object =
    'type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("P")'
  const oneOf =
    'type("unknown").narrow((data) => typeof data !== \'object\' || data === null || globalThis.Array.isArray(data) || type({a:"unknown"}).allows(data))'

  it('describes the combinator alone, so the object keeps its message', () => {
    expect(arktype({ ...base, oneOf: [{ required: ['a'] }] })).toBe(
      `type(${object}).and(${oneOf}.describe("D"))`,
    )
  })

  it('keeps the description around the split without the message', () => {
    const { 'x-properties-message': _message, ...described } = base
    expect(arktype({ ...described, oneOf: [{ required: ['a'] }] })).toBe(
      `type(${object.replace('.describe("P")', '')}).and(${oneOf}).describe("D")`,
    )
  })

  it('reports the message from the check when the combinator transforms values', () => {
    expect(
      arktype({
        ...base,
        oneOf: [{ properties: { b: { type: 'integer', format: 'int64' } } }],
      }),
    ).toBe(
      `type("unknown").narrow((data, ctx) => ${object}.allows(data) || ctx.mustBe("P")).pipe(type({"b?":type("bigint | number.integer").or(/^-?\\d+$/).pipe((data) => globalThis.BigInt(data)).narrow((data) => (data >= -9223372036854775808n && data <= 9223372036854775807n))}).describe("D"))`,
    )
  })

  it('leaves the description off the closing member beside additionalProperties', () => {
    const out = arktype({ ...base, oneOf: [{ required: ['a'] }], additionalProperties: false })
    expect(out.startsWith(`type(type(${object}).and(${oneOf}.describe("D"))).and(`)).toBe(true)
    expect(out.endsWith('.describe("D")')).toBe(false)
  })
})

describe('per-keyword messages on an untyped object-key check (#375)', () => {
  it("checks each keyword on its own, under its own message or the node's", () => {
    expect(
      arktype({
        minProperties: 1,
        maxProperties: 2,
        'x-minProperties-message': 'need one',
        'x-error-message': 'bad',
      }),
    ).toBe(
      `type("unknown").narrow((data, ctx) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).allows(data) || ctx.mustBe("need one")).narrow((data, ctx) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({}).narrow((data) => globalThis.Object.keys(data).length <= 2).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).allows(data) || ctx.mustBe("bad"))`,
    )
  })

  it('stays one check with no per-keyword message', () => {
    expect(arktype({ minProperties: 1, maxProperties: 2, 'x-error-message': 'bad' })).toBe(
      `type("unknown").narrow((data, ctx) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).narrow((data) => globalThis.Object.keys(data).length <= 2).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).allows(data) || ctx.mustBe("bad"))`,
    )
  })
})

describe('keyword-only allOf members beside a 64-bit member read the decoded value (#296)', () => {
  const definitions = {
    Id: { type: 'integer', format: 'int64' },
    Name: { type: 'string' },
  } as const

  it('checks after the decode, in a scope', () => {
    expect(
      arktype(
        {
          allOf: [
            { $ref: '#/$defs/Id' },
            { minimum: 5, 'x-minimum-message': 'at least 5' },
            { maximum: 9 },
          ],
        },
        'Schema',
        true,
        { definitions },
      ),
    ).toBe(
      `["IdSchema","=>",(data, ctx) => !(typeof data !== 'number' && typeof data !== 'bigint' || data >= 5) ? ctx.error("at least 5") : !(typeof data !== 'number' && typeof data !== 'bigint' || data <= 9) ? ctx.error("valid according to an anonymous predicate") : data]`,
    )
  })

  it('keeps the narrow beside a member that decodes nothing', () => {
    expect(
      arktype({ allOf: [{ $ref: '#/$defs/Name' }, { maxLength: 3 }] }, 'Schema', true, {
        definitions,
      }),
    ).toBe(
      `["NameSchema","&",type("unknown").narrow((data) => (typeof data !== 'string' || globalThis.Array.from(data).length <= 3))]`,
    )
  })
})

describe('a nullable node reports x-error-message for a value of the wrong kind (#366)', () => {
  const problem =
    '{problem:(ctx) => "must be bad" + (ctx.actual ? " (was " + ctx.actual + ")" : "")}'

  it.each<[JSONSchema, boolean, string]>([
    [
      { type: ['array', 'null'], items: { type: 'string' }, 'x-error-message': 'bad' },
      false,
      `type(type("string[]").describe("bad")).or("null").configure(${problem})`,
    ],
    [
      { type: ['array', 'null'], items: { $ref: '#/$defs/A' }, 'x-error-message': 'bad' },
      true,
      `[[["ASchema[]","@","bad"],"|","null"],"@",${problem}]`,
    ],
    [
      { type: ['string', 'null'], 'x-error-message': 'bad' },
      false,
      `type(type("string").describe("bad")).or("null").configure(${problem})`,
    ],
    // With no message there is nothing to set.
    [{ type: ['array', 'null'], items: { type: 'string' } }, false, '"string[] | null"'],
  ])('arktype(%j, scope %s) → %s', (schema, inScope, expected) => {
    expect(arktype(schema, 'Schema', inScope)).toBe(expected)
  })
})

describe('a union inside a scope halves its members (#207)', () => {
  // Aliases join into strings of 12, and the strings into a tuple expression.
  const refs = (count: number): JSONSchema => ({
    anyOf: Array.from({ length: count }, (_, i) => ({ $ref: `#/$defs/M${i}` })),
  })
  const group = (from: number, to: number) =>
    JSON.stringify(Array.from({ length: to - from }, (_, i) => `M${from + i}Schema`).join(' | '))
  const [a, b, c, d, e] = [group(0, 12), group(12, 24), group(24, 36), group(36, 48), group(48, 49)]

  it.each<[number, string]>([
    [24, `[${a},"|",${b}]`],
    [36, `[[${a},"|",${b}],"|",${c}]`],
    // Four groups are two pairs, not three brackets deep.
    [48, `[[${a},"|",${b}],"|",[${c},"|",${d}]]`],
    [49, `[[[${a},"|",${b}],"|",${c}],"|",[${d},"|",${e}]]`],
  ])('%i members', (count, expected) => {
    expect(arktype(refs(count), 'Schema', true)).toBe(expected)
  })
})
