import { describe, expect, it } from 'vite-plus/test'

import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { valibot } from './valibot.js'

describe('valibot', () => {
  describe('ref', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ $ref: '#/components/schemas/Test' }, 'TestSchema'],
      [{ $ref: '#/definitions/Test' }, 'TestSchema'],
      [
        {
          type: 'array',
          items: {
            $ref: '#/components/schemas/Test',
          },
        },
        'v.array(TestSchema)',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })

    describe('ref with isValibot=true', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/Test' }, 'v.lazy(() => TestSchema)'],
        [{ $ref: '#/definitions/Test' }, 'v.lazy(() => TestSchema)'],
      ])('valibot(%o, undefined, true) → %s', (input, expected) => {
        expect(valibot(input, undefined, true)).toBe(expected)
      })
    })
  })

  describe('oneOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          type: 'object',
          oneOf: [
            {
              properties: { kind: { const: 'A' } },
              required: ['kind'],
            },
            {
              properties: { kind: { const: 'B' } },
              required: ['kind'],
            },
          ],
          nullable: true,
        },
        'v.nullable(v.union([v.object({kind:v.literal("A")}),v.object({kind:v.literal("B")})]))',
      ],
      [
        {
          type: 'object',
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'v.union([ASchema,BSchema])',
      ],
      [
        {
          type: 'object',
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
          nullable: true,
        },
        'v.nullable(v.union([ASchema,BSchema]))',
      ],
      [
        {
          type: ['object', 'null'],
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'v.nullable(v.union([ASchema,BSchema]))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('anyOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          type: 'object',
          anyOf: [
            {
              properties: { kind: { const: 'A' } },
              required: ['kind'],
            },
            {
              properties: { kind: { const: 'B' } },
              required: ['kind'],
            },
          ],
          nullable: true,
        },
        'v.nullable(v.union([v.object({kind:v.literal("A")}),v.object({kind:v.literal("B")})]))',
      ],
      [
        {
          type: 'object',
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'v.union([ASchema,BSchema])',
      ],
      [
        {
          type: 'object',
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
          nullable: true,
        },
        'v.nullable(v.union([ASchema,BSchema]))',
      ],
      [
        {
          type: ['object', 'null'],
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'v.nullable(v.union([ASchema,BSchema]))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('allOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          description:
            'Abstract type for all GeoJSon object except Feature and FeatureCollection\n',
          externalDocs: {
            url: 'https://tools.ietf.org/html/rfc7946#section-3',
          },
          allOf: [
            {
              $ref: '#/components/schemas/GeoJsonObject',
            },
            {
              type: 'object',
              properties: {
                type: {
                  type: 'string',
                  enum: [
                    'Point',
                    'MultiPoint',
                    'LineString',
                    'MultiLineString',
                    'Polygon',
                    'MultiPolygon',
                    'GeometryCollection',
                  ],
                },
              },
              required: ['type'],
              discriminator: {
                propertyName: 'type',
              },
            },
          ],
        },
        'v.pipe(v.intersect([GeoJsonObjectSchema,v.object({type:v.picklist(["Point","MultiPoint","LineString","MultiLineString","Polygon","MultiPolygon","GeometryCollection"])})]),v.description("Abstract type for all GeoJSon object except Feature and FeatureCollection\\n"),v.metadata({externalDocs:{url:"https://tools.ietf.org/html/rfc7946#section-3"}}))',
      ],
      [
        {
          description: "GeoJSon 'Feature' object",
          externalDocs: {
            url: 'https://tools.ietf.org/html/rfc7946#section-3.2',
          },
          allOf: [
            {
              $ref: '#/components/schemas/GeoJsonObject',
            },
            {
              type: 'object',
              required: ['geometry', 'properties'],
              properties: {
                geometry: {
                  allOf: [
                    {
                      nullable: true,
                    },
                    {
                      $ref: '#/components/schemas/Geometry',
                    },
                  ],
                },
                properties: {
                  type: 'object',
                  nullable: true,
                },
                id: {
                  oneOf: [
                    {
                      type: 'number',
                    },
                    {
                      type: 'string',
                    },
                  ],
                },
              },
            },
          ],
        },
        'v.pipe(v.intersect([GeoJsonObjectSchema,v.object({geometry:v.nullable(GeometrySchema),properties:v.nullable(v.object({})),id:v.exactOptional(v.union([v.number(),v.string()]))})]),v.description("GeoJSon \'Feature\' object"),v.metadata({externalDocs:{url:"https://tools.ietf.org/html/rfc7946#section-3.2"}}))',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: {
                  type: 'string',
                },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: {
                  type: 'string',
                },
              },
            },
          ],
        },
        'v.intersect([v.object({a:v.string()}),v.object({b:v.string()})])',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: {
                  type: 'string',
                },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: {
                  type: 'string',
                },
              },
            },
          ],
          nullable: true,
        },
        'v.nullable(v.intersect([v.object({a:v.string()}),v.object({b:v.string()})]))',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: {
                  type: 'string',
                },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: {
                  type: 'string',
                },
              },
            },
          ],
          type: ['null'],
        },
        'v.nullable(v.intersect([v.object({a:v.string()}),v.object({b:v.string()})]))',
      ],
      [
        {
          allOf: [
            {
              $ref: '#/components/schemas/Base',
            },
            {
              default: 'hello',
            },
          ],
        },
        'v.optional(BaseSchema,"hello")',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('not', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ not: { type: 'string' } }, "v.custom<unknown>((input) => typeof input !== 'string')"],
      [
        { not: { type: 'integer' } },
        "v.custom<unknown>((input) => typeof input !== 'number' || !globalThis.Number.isInteger(input))",
      ],
      [{ not: { type: 'boolean' } }, "v.custom<unknown>((input) => typeof input !== 'boolean')"],
      [
        { not: { type: 'string' }, nullable: true },
        "v.nullable(v.custom<unknown>((input) => typeof input !== 'string'))",
      ],
      [
        { not: { type: 'string' }, type: ['null'] },
        "v.pipe(v.null(),v.check((input) => typeof input !== 'string'))",
      ],
      [{ not: { const: 42 } }, 'v.custom<unknown>((input) => input !== 42)'],
      [
        { not: { enum: ['a', 'b'] } },
        'v.custom<unknown>((input) => !["a","b"].some((item) => item === input))',
      ],
      [
        { type: 'integer', format: 'int64', not: { enum: [0] } },
        'v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n),v.check((input) => ![0n].some((item) => item === input)))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('const', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ const: 'fixed' }, 'v.literal("fixed")'],
      [{ const: 'fixed', nullable: true }, 'v.nullable(v.literal("fixed"))'],
      [{ type: ['null'], const: 'fixed' }, 'v.nullable(v.literal("fixed"))'],
      [{ const: null }, 'v.null()'],
      [{ const: [] }, 'v.custom<[]>((input) => globalThis.Array.isArray(input)&&input.length===0)'],
      [
        { const: {} },
        "v.custom<{}>((input) => typeof input==='object'&&input!==null&&!globalThis.Array.isArray(input)&&globalThis.Object.keys(input).length===0)",
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('enum', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ enum: ['A', 'B'] }, 'v.picklist(["A","B"])'],
      [{ enum: ['A', 'B'], type: ['string'], nullable: true }, 'v.nullable(v.picklist(["A","B"]))'],
      [{ enum: ['A', 'B'], type: ['string', 'null'] }, 'v.nullable(v.picklist(["A","B"]))'],
      [{ enum: [1, 2] }, 'v.union([v.literal(1),v.literal(2)])'],
      [
        { enum: [1, 2], type: ['number'], nullable: true },
        'v.nullable(v.union([v.literal(1),v.literal(2)]))',
      ],
      [
        { enum: [1, 2], type: ['number', 'null'] },
        'v.nullable(v.union([v.literal(1),v.literal(2)]))',
      ],
      [{ enum: [true, false] }, 'v.union([v.literal(true),v.literal(false)])'],
      [
        { enum: [true, false], type: ['boolean'], nullable: true },
        'v.nullable(v.union([v.literal(true),v.literal(false)]))',
      ],
      [
        { enum: [true, false], type: ['boolean', 'null'] },
        'v.nullable(v.union([v.literal(true),v.literal(false)]))',
      ],
      [{ enum: [null] }, 'v.null()'],
      [{ enum: [null], type: ['null'] }, 'v.nullable(v.null())'],
      [{ enum: ['abc'] }, 'v.literal("abc")'],
      [{ enum: ['abc'], type: ['string'], nullable: true }, 'v.nullable(v.literal("abc"))'],
      [{ enum: ['abc'], type: ['string', 'null'] }, 'v.nullable(v.literal("abc"))'],
      [{ type: 'array', enum: [[1, 2]] }, 'v.strictTuple([v.literal(1),v.literal(2)])'],
      [
        { type: 'array', nullable: true, enum: [[1, 2]] },
        'v.nullable(v.strictTuple([v.literal(1),v.literal(2)]))',
      ],
      [
        { type: ['array', 'null'], enum: [[1, 2]] },
        'v.nullable(v.strictTuple([v.literal(1),v.literal(2)]))',
      ],
      [
        {
          type: 'array',
          enum: [
            [1, 2],
            [3, 4],
          ],
        },
        'v.union([v.strictTuple([v.literal(1),v.literal(2)]),v.strictTuple([v.literal(3),v.literal(4)])])',
      ],
      [
        {
          type: 'array',
          nullable: true,
          enum: [
            [1, 2],
            [3, 4],
          ],
        },
        'v.nullable(v.union([v.strictTuple([v.literal(1),v.literal(2)]),v.strictTuple([v.literal(3),v.literal(4)])]))',
      ],
      [
        {
          type: ['array', 'null'],
          enum: [
            [1, 2],
            [3, 4],
          ],
        },
        'v.nullable(v.union([v.strictTuple([v.literal(1),v.literal(2)]),v.strictTuple([v.literal(3),v.literal(4)])]))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('string', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'string' }, 'v.string()'],
      [{ type: ['string'], nullable: true }, 'v.nullable(v.string())'],
      [{ type: ['string', 'null'] }, 'v.nullable(v.string())'],
      [
        { type: 'string', minLength: 1, maxLength: 10 },
        'v.pipe(v.string(),v.minCodePoints(1),v.maxCodePoints(10))',
      ],
      [{ type: 'string', pattern: '^\\w+$' }, 'v.pipe(v.string(),v.regex(/^\\w+$/))'],
      [{ type: 'string', default: 'test' }, 'v.optional(v.string(),"test")'],
      [
        { type: 'string', default: 'test', nullable: true },
        'v.optional(v.nullable(v.string()),"test")',
      ],
      [{ type: ['string', 'null'], default: 'test' }, 'v.optional(v.nullable(v.string()),"test")'],
      [
        { type: 'string', nullable: true, default: null },
        'v.optional(v.nullable(v.string()),null)',
      ],
      [{ type: ['string', 'null'], default: null }, 'v.optional(v.nullable(v.string()),null)'],
      [{ type: 'string', format: 'email' }, 'v.pipe(v.string(),v.email())'],
      [
        { type: 'string', format: 'uuid' },
        'v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/))',
      ],
      [{ type: 'string', format: 'uri' }, 'v.pipe(v.string(),v.url())'],
      [{ type: 'string', format: 'ipv4' }, 'v.pipe(v.string(),v.ipv4())'],
      [{ type: 'string', format: 'ipv6' }, 'v.pipe(v.string(),v.ipv6())'],
      [
        { type: 'string', format: 'date-time' },
        'v.pipe(v.string(),v.regex(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/))',
      ],
      [{ type: 'string', format: 'base64' }, 'v.pipe(v.string(),v.base64())'],
      [{ type: 'string', format: 'emoji' }, 'v.pipe(v.string(),v.emoji())'],
      [
        { type: 'string', format: 'date' },
        'v.pipe(v.string(),v.regex(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/))',
      ],
      [
        { type: 'string', format: 'time' },
        'v.pipe(v.string(),v.regex(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('number', () => {
    describe('type: number', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ type: 'number' }, 'v.number()'],
        [{ type: ['number'], nullable: true }, 'v.nullable(v.number())'],
        [{ type: ['number', 'null'] }, 'v.nullable(v.number())'],
        [{ type: 'number', minimum: 0 }, 'v.pipe(v.number(),v.minValue(0))'],
        [{ type: 'number', minimum: 100 }, 'v.pipe(v.number(),v.minValue(100))'],
        [{ type: 'number', maximum: 100 }, 'v.pipe(v.number(),v.maxValue(100))'],
        [{ type: 'number', maximum: 0 }, 'v.pipe(v.number(),v.maxValue(0))'],
        [{ type: 'number', exclusiveMinimum: 10 }, 'v.pipe(v.number(),v.gtValue(10))'],
        [{ type: 'number', exclusiveMaximum: 10 }, 'v.pipe(v.number(),v.ltValue(10))'],
        [{ type: 'number', multipleOf: 2 }, 'v.pipe(v.number(),v.multipleOf(2))'],
        [{ type: 'number', default: 100 }, 'v.optional(v.number(),100)'],
        [
          { type: 'number', default: 100, nullable: true },
          'v.optional(v.nullable(v.number()),100)',
        ],
        [{ type: ['number', 'null'], default: 100 }, 'v.optional(v.nullable(v.number()),100)'],
      ])('valibot(%o) → %s', (input, expected) => {
        expect(valibot(input)).toBe(expected)
      })
    })
  })

  describe('integer', () => {
    describe('type: integer', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ type: 'integer' }, 'v.pipe(v.number(),v.integer())'],
        [{ type: ['integer'], nullable: true }, 'v.nullable(v.pipe(v.number(),v.integer()))'],
        [{ type: ['integer', 'null'] }, 'v.nullable(v.pipe(v.number(),v.integer()))'],
        [{ type: 'integer', minimum: 100 }, 'v.pipe(v.number(),v.integer(),v.minValue(100))'],
        [{ type: 'integer', minimum: 0 }, 'v.pipe(v.number(),v.integer(),v.minValue(0))'],
        [{ type: 'integer', maximum: 100 }, 'v.pipe(v.number(),v.integer(),v.maxValue(100))'],
        [{ type: 'integer', maximum: 0 }, 'v.pipe(v.number(),v.integer(),v.maxValue(0))'],
        [{ type: 'integer', exclusiveMinimum: 10 }, 'v.pipe(v.number(),v.integer(),v.gtValue(10))'],
        [{ type: 'integer', exclusiveMaximum: 10 }, 'v.pipe(v.number(),v.integer(),v.ltValue(10))'],
        [{ type: 'integer', multipleOf: 2 }, 'v.pipe(v.number(),v.integer(),v.multipleOf(2))'],
        [{ type: 'integer', default: 100 }, 'v.optional(v.pipe(v.number(),v.integer()),100)'],
        [
          { type: 'integer', default: 100, nullable: true },
          'v.optional(v.nullable(v.pipe(v.number(),v.integer())),100)',
        ],
        [
          { type: ['integer', 'null'], default: 100 },
          'v.optional(v.nullable(v.pipe(v.number(),v.integer())),100)',
        ],
      ])('valibot(%o) → %s', (input, expected) => {
        expect(valibot(input)).toBe(expected)
      })
    })

    describe('type: integer, format: bigint', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ type: 'integer', format: 'bigint' }, 'v.bigint()'],
        [{ type: 'integer', format: 'bigint', nullable: true }, 'v.nullable(v.bigint())'],
        [{ type: ['integer', 'null'], format: 'bigint' }, 'v.nullable(v.bigint())'],
        [
          { type: 'integer', format: 'bigint', minimum: 100 },
          'v.pipe(v.bigint(),v.minValue(globalThis.BigInt(100)))',
        ],
        [
          { type: 'integer', format: 'bigint', minimum: 0 },
          'v.pipe(v.bigint(),v.minValue(globalThis.BigInt(0)))',
        ],
        [
          { type: 'integer', format: 'bigint', maximum: 100 },
          'v.pipe(v.bigint(),v.maxValue(globalThis.BigInt(100)))',
        ],
        [
          { type: 'integer', format: 'bigint', maximum: 0 },
          'v.pipe(v.bigint(),v.maxValue(globalThis.BigInt(0)))',
        ],
      ])('valibot(%o) → %s', (input, expected) => {
        expect(valibot(input)).toBe(expected)
      })
    })
  })

  describe('boolean', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'boolean' }, 'v.boolean()'],
      [{ type: ['boolean'], nullable: true }, 'v.nullable(v.boolean())'],
      [{ type: ['boolean', 'null'] }, 'v.nullable(v.boolean())'],
      [{ type: 'boolean', default: true }, 'v.optional(v.boolean(),true)'],
      [{ type: 'boolean', default: false }, 'v.optional(v.boolean(),false)'],
      [{ type: 'boolean', nullable: true }, 'v.nullable(v.boolean())'],
      [{ type: ['boolean', 'null'] }, 'v.nullable(v.boolean())'],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('array', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'array', items: { type: 'string' } }, 'v.array(v.string())'],
      [
        { type: 'array', items: { type: 'string', nullable: true } },
        'v.array(v.nullable(v.string()))',
      ],
      [{ type: 'array', items: { type: ['string', 'null'] } }, 'v.array(v.nullable(v.string()))'],
      [
        { type: 'array', nullable: true, items: { type: ['string', 'null'] } },
        'v.nullable(v.array(v.nullable(v.string())))',
      ],
      [{ type: 'array', items: { type: 'number' } }, 'v.array(v.number())'],
      [
        { type: 'array', items: { type: 'number', nullable: true } },
        'v.array(v.nullable(v.number()))',
      ],
      [{ type: 'array', items: { type: ['number', 'null'] } }, 'v.array(v.nullable(v.number()))'],
      [
        { type: 'array', nullable: true, items: { type: ['number', 'null'] } },
        'v.nullable(v.array(v.nullable(v.number())))',
      ],
      [{ type: 'array', items: { type: 'boolean' } }, 'v.array(v.boolean())'],
      [
        { type: 'array', items: { type: 'boolean', nullable: true } },
        'v.array(v.nullable(v.boolean()))',
      ],
      [{ type: 'array', items: { type: ['boolean', 'null'] } }, 'v.array(v.nullable(v.boolean()))'],
      [
        { type: 'array', nullable: true, items: { type: ['boolean', 'null'] } },
        'v.nullable(v.array(v.nullable(v.boolean())))',
      ],
      [{ type: 'array', items: { type: 'object' } }, 'v.array(v.object({}))'],
      [
        { type: 'array', items: { type: 'object', nullable: true } },
        'v.array(v.nullable(v.object({})))',
      ],
      [{ type: 'array', items: { type: ['object', 'null'] } }, 'v.array(v.nullable(v.object({})))'],
      [
        { type: 'array', nullable: true, items: { type: ['object', 'null'] } },
        'v.nullable(v.array(v.nullable(v.object({}))))',
      ],
      [
        {
          type: 'array',
          items: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        'v.array(v.array(v.string()))',
      ],
      [
        { type: 'array', items: { type: 'string' }, minItems: 1 },
        'v.pipe(v.array(v.string()),v.minLength(1))',
      ],
      [
        { type: 'array', items: { type: 'string' }, maxItems: 10 },
        'v.pipe(v.array(v.string()),v.maxLength(10))',
      ],
      [
        { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
        'v.pipe(v.array(v.string()),v.minLength(1),v.maxLength(10))',
      ],
      [
        { type: 'array', items: { type: 'string' }, minItems: 5, maxItems: 5 },
        'v.pipe(v.array(v.string()),v.length(5))',
      ],
      [
        {
          type: 'array',
          items: {
            anyOf: [
              {
                type: 'string',
              },
              {
                type: 'number',
              },
              {
                type: 'boolean',
              },
            ],
          },
        },
        'v.array(v.union([v.string(),v.number(),v.boolean()]))',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('object', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'object' }, 'v.object({})'],
      [{ type: 'object', nullable: true }, 'v.nullable(v.object({}))'],
      [{ type: ['object', 'null'] }, 'v.nullable(v.object({}))'],
      [
        { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
        'v.object({foo:v.string()})',
      ],
      [
        {
          type: 'object',
          properties: { foo: { type: 'string' } },
          required: ['foo'],
          nullable: true,
        },
        'v.nullable(v.object({foo:v.string()}))',
      ],
      [
        {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['A', 'B', 'C'],
            },
          },
          required: ['type'],
          discriminator: {
            propertyName: 'type',
          },
        },
        'v.object({type:v.picklist(["A","B","C"])})',
      ],
      [
        {
          type: 'object',
          properties: {
            test: {
              type: 'string',
            },
          },
          required: ['test'],
          additionalProperties: false,
        },
        'v.strictObject({test:v.string()})',
      ],
      [
        {
          type: 'object',
          properties: {
            test: {
              type: 'string',
            },
          },
          required: ['test'],
          additionalProperties: true,
        },
        'v.looseObject({test:v.string()})',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('date', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'date' }, 'v.date()'],
      [{ type: 'date', nullable: true }, 'v.nullable(v.date())'],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('null', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'null' }, 'v.null()'],
      [{ type: 'null', nullable: true }, 'v.null()'],
      [{ type: ['null'] }, 'v.null()'],
      [{ type: 'null', default: 'test' }, 'v.null()'],
      [{ type: ['null'], default: 'test' }, 'v.null()'],
      [{ type: 'null', nullable: true, default: 'test' }, 'v.null()'],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('any', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          type: 'any' as any,
        },
        'v.any()',
      ],
      [
        {
          type: 'any' as any,
          nullable: true,
        },
        'v.nullable(v.any())',
      ],
      [
        {
          type: ['any', 'null'],
        },
        'v.nullable(v.any())',
      ],
      [
        {
          type: 'any' as any,
          default: 'test',
        },
        'v.optional(v.any(),"test")',
      ],
      [
        {
          type: 'any' as any,
          nullable: true,
          default: 'test',
        },
        'v.optional(v.nullable(v.any()),"test")',
      ],
      [
        {
          type: ['any', 'null'],
          default: 'test',
        },
        'v.optional(v.nullable(v.any()),"test")',
      ],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('openapi', () => {
    describe('ref with openapi option', () => {
      it.concurrent.each<[JSONSchema, string]>([
        // schemas → Schema suffix
        [{ $ref: '#/components/schemas/User' }, 'UserSchema'],
        [{ $ref: '#/components/schemas/user-profile' }, 'UserProfileSchema'],
        // parameters → ParamsSchema suffix
        [{ $ref: '#/components/parameters/UserId' }, 'UserIdParamsSchema'],
        // headers → HeaderSchema suffix
        [{ $ref: '#/components/headers/X-Request-Id' }, 'XRequestIdHeaderSchema'],
        // responses → Response suffix
        [{ $ref: '#/components/responses/NotFound' }, 'NotFoundResponse'],
        // securitySchemes → SecurityScheme suffix
        [{ $ref: '#/components/securitySchemes/Bearer' }, 'BearerSecurityScheme'],
        // requestBodies → RequestBody suffix
        [{ $ref: '#/components/requestBodies/CreateUser' }, 'CreateUserRequestBody'],
        // array of refs
        [{ type: 'array', items: { $ref: '#/components/schemas/Pet' } }, 'v.array(PetSchema)'],
        // definitions/$defs fallback (not OpenAPI component path)
        [{ $ref: '#/definitions/Address' }, 'AddressSchema'],
        [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      ])('valibot(%o, "Schema", false, { openapi: true }) → %s', (input, expected) => {
        expect(valibot(input, 'Schema', false, { openapi: true })).toBe(expected)
      })
    })

    describe('ref with openapi and isValibot', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/User' }, 'v.lazy(() => UserSchema)'],
        [{ $ref: '#/components/parameters/UserId' }, 'v.lazy(() => UserIdParamsSchema)'],
        [{ $ref: '#/components/schemas/Tree' }, 'v.lazy(() => TreeSchema)'],
      ])('valibot(%o, "TreeSchema", true, { openapi: true }) → %s', (input, expected) => {
        expect(valibot(input, 'TreeSchema', true, { openapi: true })).toBe(expected)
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
        expect(valibot(schema, 'Schema', false, { openapi: true })).toBe(
          'v.object({pet:PetSchema,owner:v.exactOptional(UserProfileSchema)})',
        )
      })
    })

    describe('combinators with openapi refs', () => {
      it('should resolve oneOf $refs with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        }
        expect(valibot(schema, 'Schema', false, { openapi: true })).toBe(
          'v.union([CatSchema,DogSchema])',
        )
      })
    })

    describe('openapi edge cases', () => {
      it.concurrent.each<[JSONSchema, string, string]>([
        // Self-reference: resolved name equals rootName
        [{ $ref: '#/components/schemas/User' }, 'UserSchema', 'v.lazy(() => UserSchema)'],
        // Nullable ref with openapi (double-wrapped: ref() wraps, then valibot() wraps again)
        [
          { $ref: '#/components/schemas/Pet', nullable: true },
          'TestSchema',
          'v.nullable(PetSchema)',
        ],
        // allOf with openapi ref
        [{ allOf: [{ $ref: '#/components/schemas/Base' }] }, 'TestSchema', 'BaseSchema'],
        // anyOf with openapi ref and inline
        [
          { anyOf: [{ $ref: '#/components/schemas/A' }, { type: 'string' }] },
          'TestSchema',
          'v.union([ASchema,v.string()])',
        ],
        // URL-encoded $ref with openapi
        [{ $ref: '#/components/schemas/My%20Schema' }, 'TestSchema', 'MySchemaSchema'],
      ])('valibot(%o, %s, false, { openapi: true }) → %s', (input, rootName, expected) => {
        expect(valibot(input, rootName, false, { openapi: true })).toBe(expected)
      })
    })
  })

  describe('ref edge cases (non-openapi)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      // Relative reference (#SomeRef)
      [{ $ref: '#SomeRef' }, 'SomeRefSchema'],
      // External file with fragment
      [{ $ref: 'other.json#/definitions/Foo' }, 'v.unknown()'],
      // HTTP URL reference with .json
      [{ $ref: 'https://example.com/schemas/User.json' }, 'User'],
      // HTTP URL without .json
      [{ $ref: 'https://example.com/schemas/User' }, 'User'],
      // Fallback to any (no # and no http)
      [{ $ref: 'relative/path' }, 'v.any()'],
      // Self reference #
      [{ $ref: '#' }, 'v.lazy(() => Schema)'],
    ])('valibot(%o) → %s', (input, expected) => {
      expect(valibot(input)).toBe(expected)
    })
  })

  describe('empty combinators', () => {
    it('should handle empty oneOf', () => {
      expect(valibot({ oneOf: [] })).toBe('v.any()')
    })

    it('should handle empty anyOf', () => {
      expect(valibot({ anyOf: [] })).toBe('v.any()')
    })
  })

  describe('wrap edge cases', () => {
    it('should handle nullable via type array with null', () => {
      expect(valibot({ type: ['string', 'null'] })).toBe('v.nullable(v.string())')
    })

    it('should handle default with nullable', () => {
      expect(valibot({ type: 'string', nullable: true, default: 'x' })).toBe(
        'v.optional(v.nullable(v.string()),"x")',
      )
    })
  })

  describe('readonly option', () => {
    it('should add v.readonly() to object', () => {
      expect(
        valibot(
          { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
          'Schema',
          false,
          { readonly: true },
        ),
      ).toBe('v.pipe(v.object({name:v.string()}),v.readonly())')
    })

    it('should add v.readonly() to array', () => {
      expect(
        valibot({ type: 'array', items: { type: 'string' } }, 'Schema', false, {
          readonly: true,
        }),
      ).toBe('v.pipe(v.array(v.string()),v.readonly())')
    })

    it('should not add v.readonly() to string', () => {
      expect(valibot({ type: 'string' }, 'Schema', false, { readonly: true })).toBe('v.string()')
    })
  })

  describe('x-brand', () => {
    it('should add v.brand() for string', () => {
      expect(valibot({ type: 'string', 'x-brand': 'UserId' })).toBe(
        'v.pipe(v.string(),v.brand("UserId"))',
      )
    })

    it('should add v.brand() for number with constraints', () => {
      expect(valibot({ type: 'number', minimum: 0, 'x-brand': 'Price' })).toBe(
        'v.pipe(v.pipe(v.number(),v.minValue(0)),v.brand("Price"))',
      )
    })

    it('should add v.brand() after v.nullable()', () => {
      expect(valibot({ type: 'string', nullable: true, 'x-brand': 'Email' })).toBe(
        'v.pipe(v.nullable(v.string()),v.brand("Email"))',
      )
    })

    it('should add v.brand() after v.optional()', () => {
      expect(valibot({ type: 'string', default: 'foo', 'x-brand': 'Name' })).toBe(
        'v.pipe(v.optional(v.string(),"foo"),v.brand("Name"))',
      )
    })

    it('should add v.brand() for integer', () => {
      expect(valibot({ type: 'integer', minimum: 0, 'x-brand': 'Quantity' })).toBe(
        'v.pipe(v.pipe(v.number(),v.integer(),v.minValue(0)),v.brand("Quantity"))',
      )
    })

    it('should add v.brand() for array', () => {
      expect(
        valibot({ type: 'array', items: { type: 'string' }, minItems: 1, 'x-brand': 'Tags' }),
      ).toBe('v.pipe(v.pipe(v.array(v.string()),v.minLength(1)),v.brand("Tags"))')
    })
  })

  describe('code-emitting extensions (unsafeCodeExtensions)', () => {
    const unsafe = { unsafeCodeExtensions: true }

    it('adds v.check action to the pipe', () => {
      expect(
        valibot(
          { type: 'string', 'x-check': 'v.check((input) => input.length > 0, "non-empty")' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('v.pipe(v.string(),v.check((input) => input.length > 0, "non-empty"))')
    })

    it('adds v.transform action to the pipe', () => {
      expect(
        valibot(
          { type: 'string', 'x-transform': 'v.transform((input) => input.toUpperCase())' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('v.pipe(v.string(),v.transform((input) => input.toUpperCase()))')
    })

    it('silently ignores x-check when flag is not set', () => {
      expect(valibot({ type: 'string', 'x-check': 'v.check((input) => input.length > 0)' })).toBe(
        'v.string()',
      )
    })

    it('silently ignores denylisted values', () => {
      expect(
        valibot({ type: 'string', 'x-check': 'v.check(() => eval("x"))' }, 'Schema', false, unsafe),
      ).toBe('v.string()')
    })
  })

  describe('x-fallback', () => {
    it('wraps a plain string with v.fallback()', () => {
      expect(valibot({ type: 'string', 'x-fallback': 'guest' })).toBe(
        'v.fallback(v.string(),"guest")',
      )
    })

    it('wraps a numeric schema with v.fallback()', () => {
      expect(valibot({ type: 'integer', minimum: 0, 'x-fallback': 0 })).toBe(
        'v.fallback(v.pipe(v.number(),v.integer(),v.minValue(0)),0)',
      )
    })

    it('wraps after v.brand() so brand is preserved on success path', () => {
      expect(valibot({ type: 'string', 'x-brand': 'UserId', 'x-fallback': 'anon' })).toBe(
        'v.fallback(v.pipe(v.string(),v.brand("UserId")),"anon")',
      )
    })

    it('accepts boolean fallback value', () => {
      expect(valibot({ type: 'boolean', 'x-fallback': false })).toBe(
        'v.fallback(v.boolean(),false)',
      )
    })
  })

  describe('x-prefixItems-message', () => {
    it('wraps tuple with rawCheck that rewrites element-level messages', () => {
      expect(
        valibot({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'number' }],
          'x-prefixItems-message': 'bad tuple',
        }),
      ).toBe(
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.union([v.looseTuple([v.string(),v.number()]),v.strictTuple([v.string()]),v.strictTuple([])]),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:"bad tuple",path:issue.path})}else{addIssue({message:issue.message})}}}}),v.union([v.looseTuple([v.string(),v.number()]),v.strictTuple([v.string()]),v.strictTuple([])]))',
      )
    })

    it('falls through to plain tuple when message is absent', () => {
      expect(
        valibot({ type: 'array', prefixItems: [{ type: 'string' }, { type: 'number' }] }),
      ).toBe(
        'v.union([v.looseTuple([v.string(),v.number()]),v.strictTuple([v.string()]),v.strictTuple([])])',
      )
    })
  })

  describe('x-items-message', () => {
    it('wraps array with rawCheck that rewrites element-level messages', () => {
      expect(
        valibot({ type: 'array', items: { type: 'string' }, 'x-items-message': 'bad items' }),
      ).toBe(
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.array(v.string()),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:"bad items",path:issue.path})}else{addIssue({message:issue.message})}}}}),v.array(v.string()))',
      )
    })

    it('preserves min/max chain after wrap', () => {
      expect(
        valibot({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          maxItems: 5,
          'x-items-message': 'bad items',
        }),
      ).toBe(
        'v.pipe(v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.array(v.string()),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:"bad items",path:issue.path})}else{addIssue({message:issue.message})}}}}),v.array(v.string())),v.minLength(1),v.maxLength(5))',
      )
    })
  })

  describe('x-implication-message', () => {
    it('takes precedence over x-anyOf-message', () => {
      expect(
        valibot({
          anyOf: [{ type: 'string' }, { type: 'number' }],
          'x-anyOf-message': 'any',
          'x-implication-message': 'implication failed',
        }),
      ).toBe('v.union([v.string(),v.number()],"implication failed")')
    })
  })

  describe('x-length-message', () => {
    it('falls back for minItems when x-minItems-message absent', () => {
      expect(
        valibot({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          'x-length-message': 'bad length',
        }),
      ).toBe('v.pipe(v.array(v.string()),v.minLength(1,"bad length"))')
    })
  })

  describe('paramIn coercion', () => {
    it('query: integer → string transform', () => {
      expect(valibot({ type: 'integer' }, 'Schema', false, { paramIn: 'query' })).toBe(
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())",
      )
    })

    it('query: number → string transform', () => {
      expect(valibot({ type: 'number' }, 'Schema', false, { paramIn: 'query' })).toBe(
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:'number'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite())",
      )
    })

    it("path: boolean → picklist('true'|'false') transform", () => {
      expect(valibot({ type: 'boolean' }, 'Schema', false, { paramIn: 'path' })).toBe(
        'v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input))))',
      )
    })

    it('no paramIn: integer → v.pipe(v.number(),v.integer())', () => {
      expect(valibot({ type: 'integer' })).toBe('v.pipe(v.number(),v.integer())')
    })

    it('x-coerce: false overrides paramIn (user opt-out wins)', () => {
      expect(
        valibot({ type: 'integer', 'x-coerce': false }, 'Schema', false, { paramIn: 'query' }),
      ).toBe('v.pipe(v.number(),v.integer())')
    })

    it('query: integer with default → default emitted as string-wire literal', () => {
      expect(
        valibot({ type: 'integer', default: 1, minimum: 1 }, 'Schema', false, { paramIn: 'query' }),
      ).toBe(
        'v.pipe(v.optional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(1)),"1"),v.metadata({default:1}))',
      )
    })

    it('query: number with default → default emitted as string-wire literal', () => {
      expect(valibot({ type: 'number', default: 2.5 }, 'Schema', false, { paramIn: 'query' })).toBe(
        'v.pipe(v.optional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:\'number\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite()),"2.5"),v.metadata({default:2.5}))',
      )
    })

    it('path: boolean with default → default emitted as string-wire literal', () => {
      expect(
        valibot({ type: 'boolean', default: true }, 'Schema', false, { paramIn: 'path' }),
      ).toBe(
        'v.pipe(v.optional(v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input)))),"true"),v.metadata({default:true}))',
      )
    })

    it('no paramIn: integer with default keeps the numeric default (no string-wire coercion)', () => {
      expect(valibot({ type: 'integer', default: 1 })).toBe(
        'v.optional(v.pipe(v.number(),v.integer()),1)',
      )
    })
  })

  describe('x-unevaluatedProperties-message', () => {
    it('switches to v.strictObject with the message as second argument', () => {
      expect(
        valibot({
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['a'],
          unevaluatedProperties: false,
          'x-unevaluatedProperties-message': 'no extras',
        }),
      ).toBe('v.strictObject({a:v.string()},"no extras")')
    })
  })

  describe('x-unevaluatedItems-message (prefixItems tuple)', () => {
    it('emits v.strictTuple with the message when unevaluatedItems: false', () => {
      expect(
        valibot({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: false,
          'x-unevaluatedItems-message': 'no extras',
        }),
      ).toBe(
        'v.pipe(v.unknown(),v.check((input)=>!globalThis.Array.isArray(input)||input.length<=2,"no extras"),v.union([v.strictTuple([v.string(),v.boolean()]),v.strictTuple([v.string()]),v.strictTuple([])]))',
      )
    })

    it('emits v.tupleWithRest when unevaluatedItems is a schema', () => {
      expect(
        valibot({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: { type: 'integer' },
        }),
      ).toBe(
        'v.union([v.tupleWithRest([v.string(),v.boolean()],v.pipe(v.number(),v.integer())),v.strictTuple([v.string()]),v.strictTuple([])])',
      )
    })
  })
})

describe('valibot not: $ref / type arrays / combinators / message', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { not: { $ref: '#/components/schemas/Foo' } },
      'v.custom<unknown>((input) => !v.safeParse(FooSchema,input).success)',
    ],
    [
      { not: { type: ['string', 'number'] } },
      "v.custom<unknown>((input) => (typeof input !== 'string') && (typeof input !== 'number'))",
    ],
    [{ not: { type: 'number' } }, "v.custom<unknown>((input) => typeof input !== 'number')"],
    [{ not: { type: 'array' } }, 'v.custom<unknown>((input) => !globalThis.Array.isArray(input))'],
    [
      { not: { type: 'object' } },
      "v.custom<unknown>((input) => typeof input !== 'object' || input === null || globalThis.Array.isArray(input))",
    ],
    [{ not: { type: 'null' } }, 'v.custom<unknown>((input) => input !== null)'],
    [
      { not: { oneOf: [{ type: 'string' }, { type: 'number' }] } },
      'v.custom<unknown>((input) => !v.safeParse(v.union([v.string(),v.number()]),input).success)',
    ],
    [
      { not: { type: 'string' }, 'x-not-message': 'no strings' },
      `v.custom<unknown>((input) => typeof input !== 'string',"no strings")`,
    ],
    // A `format` with no type is read as any value, so the `not` is left out.
    [{ not: { format: 'email' } }, 'v.any()'],
  ])('valibot(%o) → %s', (input, expected) => {
    expect(valibot(input)).toBe(expected)
  })
})

describe('valibot contains / minContains / maxContains', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' } },
      'v.pipe(v.array(v.number()),v.check((input)=>input.some((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success)))',
    ],
    [
      {
        type: 'array',
        items: { type: 'number' },
        contains: { type: 'integer' },
        'x-contains-message': 'need int',
      },
      'v.pipe(v.array(v.number()),v.check((input)=>input.some((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success),"need int"))',
    ],
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' }, minContains: 2 },
      'v.pipe(v.array(v.number()),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length>=2))',
    ],
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' }, maxContains: 3 },
      'v.pipe(v.array(v.number()),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length>=1),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length<=3))',
    ],
    [
      {
        type: 'array',
        items: { type: 'number' },
        contains: { type: 'integer' },
        minContains: 1,
        maxContains: 2,
        'x-minContains-message': 'few',
        'x-maxContains-message': 'many',
      },
      'v.pipe(v.array(v.number()),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length>=1,"few"),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length<=2,"many"))',
    ],
    [
      {
        type: 'array',
        items: { type: 'number' },
        contains: { type: 'integer' },
        minContains: 0,
        maxContains: 2,
      },
      'v.pipe(v.array(v.number()),v.check((input)=>input.filter((item)=>v.safeParse(v.pipe(v.number(),v.integer()),item).success).length<=2))',
    ],
  ])('valibot(%o) → %s', (input, expected) => {
    expect(valibot(input)).toBe(expected)
  })

  describe('#99: wire bigint, binary files and RFC 3339 times', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'integer', format: 'bigint' },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.metadata({type:"integer",format:"bigint"}),v.pipe(v.string(),v.regex(/^-?\\d+$/),v.transform((input)=>globalThis.BigInt(input)),v.bigint()))',
      ],
      [{ type: 'string', format: 'binary' }, undefined, 'v.file()'],
      [
        { type: 'string', format: 'time' },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.regex(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
      [
        { type: 'boolean' },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input))))',
      ],
    ])('valibot(%o, %o) → %s', (schema, options, expected) => {
      expect(valibot(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#102: the wire-parameter coercion of #96', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query' },
        'v.pipe(v.unknown(),v.metadata({type:"array",items:{type:"integer"}}),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())))',
      ],
      [
        { type: 'integer', enum: [1, 2] },
        { paramIn: 'query' },
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',enum:[1,2]}),v.transform((input)=>globalThis.Number(input)),v.union([v.literal(1),v.literal(2)]))",
      ],
      [
        { type: 'boolean', const: true },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.metadata({type:"boolean",const:true}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input)),v.literal(true)))',
      ],
      [
        { type: 'integer', nullable: true },
        { paramIn: 'query' },
        'v.pipe(v.unknown(),v.metadata({type:["integer","null"]}),v.transform((input)=>(input===\'null\'?null:input)),v.nullable(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())))',
      ],
      [
        { oneOf: [{ type: 'integer' }, { type: 'null' }] },
        { paramIn: 'query' },
        'v.pipe(v.unknown(),v.metadata({oneOf:[{type:"integer"},{type:"null"}]}),v.transform((input)=>(input===\'null\'?null:input)),v.nullable(v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()),v.pipe(v.unknown(),v.metadata({type:"null"}),v.transform((input)=>(input===\'null\'?null:input)),v.null())])))',
      ],
      [
        { minimum: 1 },
        { paramIn: 'query' },
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:'number',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite(),v.minValue(1))",
      ],
      [{ maxLength: 3 }, { paramIn: 'query' }, 'v.pipe(v.string(),v.maxCodePoints(3))'],
      [
        { type: 'integer', not: { const: 0 } },
        { paramIn: 'query' },
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.check((input) => input !== 0))",
      ],
      [
        { type: ['integer', 'string'] },
        { paramIn: 'query' },
        'v.pipe(v.unknown(),v.metadata({type:["integer","string"]}),v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()),v.string()]))',
      ],
      [{ type: ['string', 'number'] }, undefined, 'v.union([v.string(),v.number()])'],
      [
        { type: 'integer', format: 'int64' },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.metadata({type:"integer",format:"int64"}),v.pipe(v.string(),v.regex(/^-?\\d+$/),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n)))',
      ],
      [
        { type: 'integer', format: 'uint64' },
        undefined,
        'v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(0n),v.maxValue(18446744073709551615n))',
      ],
      [
        { type: 'integer', format: 'int64', enum: [1, 2] },
        undefined,
        'v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.union([v.literal(1n),v.literal(2n)]))',
      ],
      [{ type: 'string', format: 'nanoid' }, undefined, 'v.pipe(v.string(),v.nanoid())'],
      [{ type: 'string', format: 'cuid2' }, undefined, 'v.pipe(v.string(),v.cuid2())'],
      [{ type: 'string', format: 'ulid' }, undefined, 'v.pipe(v.string(),v.ulid())'],
      [{ type: 'string', format: 'mac' }, undefined, 'v.pipe(v.string(),v.mac())'],
      [{ type: 'string', format: 'hex' }, undefined, 'v.pipe(v.string(),v.hexadecimal())'],
      [{ type: 'string', format: 'url' }, undefined, 'v.pipe(v.string(),v.url())'],
      [
        { type: 'string', format: 'httpUrl' },
        undefined,
        'v.pipe(v.string(),v.url(),v.regex(/^https?:\\/\\//))',
      ],
      [
        { type: 'string', format: 'uuidv4' },
        undefined,
        'v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-4[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$/))',
      ],
      [
        { type: 'string', format: 'uuid', 'x-uuidVersion': 'v7' },
        undefined,
        'v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-7[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$/))',
      ],
      [
        { type: 'string', format: 'base64url' },
        undefined,
        'v.pipe(v.string(),v.regex(/^[A-Za-z0-9_-]*$/))',
      ],
      [
        { type: 'string', format: 'hostname' },
        undefined,
        'v.pipe(v.string(),v.regex(/^(?=.{1,253}\\.?$)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9](?:[-0-9a-zA-Z]{0,61}[0-9a-zA-Z])?)*\\.?$/))',
      ],
      [
        { type: 'string', format: 'guid' },
        undefined,
        'v.pipe(v.string(),v.regex(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/))',
      ],
      [
        { type: 'string', format: 'e164' },
        undefined,
        'v.pipe(v.string(),v.regex(/^\\+[1-9]\\d{6,14}$/))',
      ],
      [
        { type: 'string', format: 'cidrv4' },
        undefined,
        'v.pipe(v.string(),v.regex(/^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\/([0-9]|[1-2][0-9]|3[0-2])$/))',
      ],
      [
        { type: 'string', format: 'duration' },
        undefined,
        'v.pipe(v.string(),v.regex(/^P(?:(\\d+W)|(?!.*W)(?=\\d|T\\d)(\\d+Y)?(\\d+M)?(\\d+D)?(T(?=\\d)(\\d+H)?(\\d+M)?(\\d+([.,]\\d+)?S)?)?)$/))',
      ],
      [{ type: 'string', format: 'trim' }, undefined, 'v.pipe(v.string(),v.trim())'],
      [
        { type: 'string', format: 'email', 'x-trim': true },
        undefined,
        'v.pipe(v.string(),v.trim(),v.email())',
      ],
      [
        // A `constructor` key in an object literal is checked against Object's own member.
        { type: 'object', properties: Object.fromEntries([['constructor', { type: 'integer' }]]) },
        { paramIn: 'query' },
        'v.pipe(v.unknown(),v.metadata({type:"object",properties:{constructor:{type:"integer"}}}),v.transform((input)=>(typeof input==="object"&&input!==null&&!globalThis.Array.isArray(input)?globalThis.Object.assign(globalThis.Object.create(null),input):input)),v.object({constructor:v.exactOptional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()))}))',
      ],
      [
        { type: 'object', properties: { int_def: { type: 'integer', default: 20 } } },
        { paramIn: 'query' },
        'v.object({int_def:v.pipe(v.optional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()),"20"),v.metadata({default:20}))})',
      ],
      [
        {
          type: 'object',
          properties: { a: { type: 'string', default: 'x' }, b: { type: 'string' } },
        },
        undefined,
        'v.object({a:v.optional(v.string(),"x"),b:v.exactOptional(v.string())})',
      ],
      [
        { type: 'number' },
        { paramIn: 'query' },
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:'number'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite())",
      ],
      [
        { type: 'number', format: 'float32' },
        undefined,
        'v.pipe(v.number(),v.minValue(-3.4028234663852886e38),v.maxValue(3.4028234663852886e38))',
      ],
      [
        { type: 'integer' },
        { paramIn: 'query' },
        "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())",
      ],
      [
        { type: 'integer', format: 'int32' },
        undefined,
        'v.pipe(v.number(),v.integer(),v.minValue(-2147483648),v.maxValue(2147483647))',
      ],
      [
        { type: 'integer', format: 'uint32' },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\',format:"uint32",minimum:0,maximum:4294967295}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(0),v.maxValue(4294967295))',
      ],
      [
        { type: 'string', format: 'date' },
        undefined,
        'v.pipe(v.string(),v.regex(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/))',
      ],
      [
        { type: 'string', format: 'date-time', 'x-isoPrecision': 3 },
        { paramIn: 'query' },
        'v.pipe(v.string(),v.regex(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d\\.\\d{3}(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/))',
      ],
      [
        { type: 'string', format: 'date-time', 'x-isoOffset': false, 'x-isoLocal': true },
        undefined,
        'v.pipe(v.string(),v.regex(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z)|(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?)$/))',
      ],
      [
        { type: 'string', format: 'time', 'x-isoPrecision': -1 },
        undefined,
        'v.pipe(v.string(),v.regex(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
      [
        { type: 'string', format: 'time', 'x-isoOffset': false },
        undefined,
        'v.pipe(v.string(),v.regex(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?$/))',
      ],
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query', explode: false },
        'v.pipe(v.unknown(),v.metadata({type:"array",items:{type:"integer"}}),v.transform((input)=>{if(typeof input!==\'string\')return input;const text=input;return (text===\'\'?[]:text.split(","))}),v.unknown(),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())))',
      ],
      [
        { type: 'object', properties: { age: { type: 'integer' } } },
        { paramIn: 'query', style: 'deepObject' },
        'v.pipe(v.unknown(),v.metadata({type:"object",properties:{age:{type:"integer"}}}),v.transform((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return input;const out=globalThis.Object.entries(input).reduce<{[k:string]:unknown}>((acc,[key,value])=>{const name=/^[^[\\]]+\\[([^\\]]+)\\]$/u.exec(key)?.[1];return name===undefined?acc:{...acc,[name]:value}},{});return globalThis.Object.keys(out).length>0?out:input}),v.object({age:v.exactOptional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()))}))',
      ],
      [
        { type: 'object', properties: { id: { type: 'integer' } } },
        { paramIn: 'query', contentType: 'application/json' },
        '((s)=>v.pipe(v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,v.metadata({type:"object",properties:{id:{type:"integer"}}}),v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;if(typeof input!==\'string\')return input;try{return globalThis.JSON.parse(input)}catch{addIssue({message:\'Invalid JSON\'});return NEVER}}),s))(v.object({id:v.exactOptional(v.pipe(v.number(),v.integer()))}))',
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
        `v.object({filter:((s)=>v.pipe(v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,v.metadata({type:"object",properties:{id:{type:"integer"}}}),v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;if(typeof input!=='string')return input;try{return globalThis.JSON.parse(input)}catch{addIssue({message:'Invalid JSON'});return NEVER}}),s))(v.object({id:v.exactOptional(v.pipe(v.number(),v.integer()))})),page:v.exactOptional(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger()))})`,
      ],
      [
        { type: 'string' },
        { paramIn: 'query', allowEmptyValue: true },
        'v.pipe(v.unknown(),v.metadata({type:"string"}),v.transform((input)=>(input===\'\'?undefined:input)),v.string())',
      ],
    ])('valibot(%o, %o) → %s', (schema, options, expected) => {
      expect(valibot(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#105: minLength / maxLength count code points', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'string', minLength: 2, maxLength: 4 },
        undefined,
        'v.pipe(v.string(),v.minCodePoints(2),v.maxCodePoints(4))',
      ],
      [
        { type: 'string', minLength: 6, maxLength: 6, 'x-length-message': 'six' },
        undefined,
        'v.pipe(v.string(),v.codePoints(6))',
      ],
    ])('valibot(%o, %o) → %s', (schema, options, expected) => {
      expect(valibot(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#106: a $ref beside a default is wrapped once', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        {
          type: 'object',
          properties: { ref_def: { $ref: '#/components/schemas/Count', default: 3 } },
        },
        { paramIn: 'query', definitions: { Count: { type: 'integer' } } },
        'v.object({ref_def:v.pipe(v.optional(CountSchema,"3"),v.metadata({default:3}))})',
      ],
      // A definition the options don't hold is not known to read text (#415).
      [
        {
          type: 'object',
          properties: { ref_def: { $ref: '#/components/schemas/Count', default: 3 } },
        },
        { paramIn: 'query' },
        'v.object({ref_def:v.optional(CountSchema,3)})',
      ],
      [{ $ref: '#/components/schemas/Count', default: 3 }, undefined, 'v.optional(CountSchema,3)'],
      [
        { $ref: '#/components/schemas/Count', nullable: true },
        undefined,
        'v.nullable(CountSchema)',
      ],
    ])('valibot(%o, %o) → %s', (schema, options, expected) => {
      expect(valibot(schema, 'Schema', false, options)).toBe(expected)
    })
  })
})

describe('allOf keyword members', () => {
  it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
    [
      { allOf: [{ type: 'integer' }, { minimum: 5 }] },
      undefined,
      'v.pipe(v.number(),v.integer(),v.minValue(5))',
    ],
    [
      { allOf: [{ minimum: 5 }] },
      undefined,
      "v.pipe(v.any(),v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input >= 5)))",
    ],
    [
      { allOf: [{ type: 'integer' }, { minimum: 5 }] },
      { paramIn: 'query' },
      'v.pipe(v.string(),v.metadata({allOf:[{type:"integer"},{minimum:5}]}),v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\',minimum:5}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(5)))',
    ],
  ])('valibot(%o, %o) → %s', (schema, options, expected) => {
    expect(valibot(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('a null member and a null enum value are emitted once (#16, #20)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ anyOf: [{ type: 'string' }, { type: 'null' }] }, 'v.union([v.string(),v.null()])'],
    [{ type: ['string', 'null'], enum: ['a', 'b', null] }, 'v.nullable(v.picklist(["a","b"]))'],
  ])('valibot(%o) → %s', (input, expected) => {
    expect(valibot(input)).toBe(expected)
  })
})

describe('valibot const of an int64 beyond 1e21', () => {
  it('spells the literal in digits', () => {
    expect(valibot({ type: 'integer', format: 'int64', const: 1e21 })).toBe(
      String.raw`v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.literal(1000000000000000000000n))`,
    )
  })
})

describe('array default under a draft-04 items list (#253)', () => {
  it('reads the default by the first schema, as the array is emitted', () => {
    expect(
      valibot({ type: 'array', items: [{ type: 'integer' }], default: ['4'] }, 'Schema', false),
    ).toBe('v.optional(v.array(v.pipe(v.number(),v.integer())),[4])')
  })
})

describe('an array default with 64-bit integer items (#265)', () => {
  it('writes the items as bigint literals', () => {
    expect(
      valibot({ type: 'array', items: { type: 'integer', format: 'int64' }, default: ['4', 5] }),
    ).toBe(
      'v.optional(v.array(v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n))),[4n,5n])',
    )
  })
})

describe('#217: an enum of strings and numbers on the wire', () => {
  it('reads each text as its member, the default given as text', () => {
    expect(
      valibot({ type: 'string', enum: ['none', 1, 2, 'latest'], default: 1 }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'v.pipe(v.optional(v.pipe(v.string(),v.metadata({type:"string",enum:["none",1,2,"latest"]}),v.pipe(v.string(),v.transform((input)=>input==="1"?1:input==="2"?2:input),v.union([v.literal("none"),v.literal(1),v.literal(2),v.literal("latest")]))),"1"),v.metadata({default:1}))',
    )
  })
})

describe('a 64-bit digit-string default (#312)', () => {
  it('writes the bigint literal from the digits', () => {
    expect(valibot({ type: 'integer', format: 'int64', default: '9223372036854775807' })).toBe(
      'v.optional(v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n)),9223372036854775807n)',
    )
  })

  const int64: JSONSchema = { type: 'integer', format: 'int64' }

  it('writes digits beside a $ref and through every allOf member (#336 review)', () => {
    expect(
      valibot(
        { $ref: '#/components/schemas/Big', default: '9223372036854775807' },
        'Schema',
        false,
        { definitions: { Big: int64 } },
      ),
    ).toBe('v.optional(BigSchema,9223372036854775807n)')
    expect(valibot({ allOf: [int64, { minimum: 0 }], default: '9223372036854775807' })).toBe(
      'v.optional(v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n),v.minValue(0n)),9223372036854775807n)',
    )
  })

  it('writes the digits of an item behind an allOf as a bigint (#336 review)', () => {
    expect(
      valibot({
        type: 'array',
        items: { allOf: [{ type: 'integer', format: 'bigint' }] },
        default: ['123456789012345678901'],
      }),
    ).toBe('v.optional(v.array(v.bigint()),[globalThis.BigInt("123456789012345678901")])')
  })
})

describe('#407: a 64-bit enum of strings and numbers on the wire', () => {
  it.each<[JSONSchema, string]>([
    // Each number text reads as the bigint its literal holds, the text default included.
    [
      { type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2], default: 2 },
      'v.optional(v.pipe(v.string(),v.metadata({type:["string","integer"],format:"int64",enum:["none",-1,2]}),v.pipe(v.string(),v.transform((input)=>input==="-1"?-1n:input==="2"?2n:input),v.union([v.literal("none"),v.literal(-1n),v.literal(2n)]))),"2")',
    ],
    [
      { type: ['string', 'integer', 'boolean'], format: 'uint64', enum: ['all', 0, true] },
      'v.pipe(v.string(),v.metadata({type:["string","integer","boolean"],format:"uint64",enum:["all",0,true]}),v.pipe(v.string(),v.transform((input)=>input==="0"?0n:input==="true"?true:input),v.union([v.literal("all"),v.literal(0n),v.literal(true)])))',
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

describe('#292: a default on an enum member no wire text reads as', () => {
  const options: EmitOptions = {
    paramIn: 'query',
    definitions: { Level: { type: 'string', enum: ['1', 1, 2] } },
  }
  it.each<[JSONSchema, string]>([
    // The text "1" reads as the string member, so the default is the member itself, and the
    // reader lets a value that is no text through.
    [
      { type: 'string', enum: ['1', 1, 2], default: 1 },
      'v.optional(v.pipe(v.unknown(),v.metadata({type:"string",enum:["1",1,2]}),v.transform((input)=>input==="2"?2:input),v.union([v.literal("1"),v.literal(1),v.literal(2)])),1)',
    ],
    [
      { type: 'string', enum: ['true', true], default: true },
      'v.optional(v.union([v.literal("true"),v.literal(true)]),true)',
    ],
    // Beside a `$ref`, on an `allOf` or on a union, the default reaches the same enum.
    [{ $ref: '#/$defs/Level', default: 1 }, 'v.optional(LevelSchema,1)'],
    [{ allOf: [{ $ref: '#/$defs/Level' }], default: 1 }, 'v.optional(LevelSchema,1)'],
    [
      { anyOf: [{ type: 'string', enum: ['1', 1, 2] }], default: 1 },
      'v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{type:"string",enum:["1",1,2]}]}),v.union([v.pipe(v.unknown(),v.metadata({type:"string",enum:["1",1,2]}),v.transform((input)=>input==="2"?2:input),v.union([v.literal("1"),v.literal(1),v.literal(2)]))])),1)',
    ],
    // The enum's reader takes the member wherever the default is, and with none.
    [
      { type: 'string', enum: ['1', 1, 2] },
      'v.pipe(v.unknown(),v.metadata({type:"string",enum:["1",1,2]}),v.transform((input)=>input==="2"?2:input),v.union([v.literal("1"),v.literal(1),v.literal(2)]))',
    ],
    // A member a text reads as keeps the default given as text.
    [
      { type: 'string', enum: ['1', 1, 2], default: 2 },
      'v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({type:"string",enum:["1",1,2]}),v.transform((input)=>input==="2"?2:input),v.union([v.literal("1"),v.literal(1),v.literal(2)])),"2"),v.metadata({default:2}))',
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('#406: a default in an allOf member of its own on the wire', () => {
  const options: EmitOptions = {
    paramIn: 'query',
    definitions: {
      Level: { type: 'string', enum: ['1', 1, 2] },
      Count: { type: 'integer', 'x-coerce': false },
      Nullable: { anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'null' }] },
      Anything: {},
    },
  }
  const integerReader =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())"
  it.each<[JSONSchema, string]>([
    // `v.optional` feeds the default through the members, which read text, so it is written as
    // its text and documented as the value, as a default beside the `allOf` is: with the input
    // side's document and the `null` text read beside it too (#412).
    [
      { allOf: [{ type: 'integer' }, { default: 1 }] },
      `v.pipe(v.optional(v.pipe(v.string(),v.metadata({allOf:[{type:"integer"}]}),${integerReader}),"1"),v.metadata({default:1}))`,
    ],
    [
      { allOf: [{ type: 'boolean' }, { type: 'null' }, { default: true }] },
      'v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{allOf:[{type:"boolean"},{type:"null"}]},{type:"null"}]}),v.transform((input)=>(input===\'null\'?null:input)),v.nullable(v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input)))))),"true"),v.metadata({default:true}))',
    ],
    // A 64-bit integer has no JSON value to document.
    [
      { allOf: [{ type: 'integer', format: 'int64' }, { default: 1 }] },
      'v.optional(v.pipe(v.string(),v.metadata({allOf:[{type:"integer",format:"int64"}]}),v.pipe(v.string(),v.metadata({type:"integer",format:"int64"}),v.pipe(v.string(),v.regex(/^-?\\d+$/),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n)))),"1")',
    ],
    // The members read the text whatever `x-coerce` the `allOf` itself carries; a member that
    // reads the value (`x-coerce: false`), itself or through a `$ref`, takes the value.
    [
      { allOf: [{ type: 'integer' }, { default: 1 }], 'x-coerce': false },
      `v.pipe(v.optional(${integerReader},"1"),v.metadata({default:1}))`,
    ],
    [
      { allOf: [{ type: 'integer', 'x-coerce': false }, { default: 1 }] },
      'v.optional(v.pipe(v.number(),v.integer()),1)',
    ],
    [{ allOf: [{ $ref: '#/$defs/Count' }, { default: 1 }] }, 'v.optional(CountSchema,1)'],
    [{ allOf: [{ $ref: '#/$defs/Nullable' }, { default: 1 }] }, 'v.optional(NullableSchema,1)'],
    // An array's items read its elements, whatever `x-coerce` the array itself carries.
    [
      {
        allOf: [{ type: 'array', items: { type: 'integer', 'x-coerce': false } }, { default: [1] }],
      },
      'v.optional(v.pipe(v.unknown(),v.metadata({type:"array",items:{type:"integer"}}),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(v.pipe(v.number(),v.integer()))),[1])',
    ],
    [
      {
        allOf: [{ type: 'array', items: { type: 'integer' }, 'x-coerce': false }, { default: [1] }],
      },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({allOf:[{type:"array",items:{type:"integer"}}]}),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(${integerReader})),["1"]),v.metadata({default:[1]}))`,
    ],
    // A keyword member reads text where it is given the type its keywords imply, and takes any
    // value where it stays a check (`x-coerce: false` on the `allOf`). With no member reading
    // text, nothing reads it back, so the default is the value, as in Zod and Effect.
    [
      { allOf: [{ minimum: 1 }, { default: 1 }] },
      'v.pipe(v.optional(v.pipe(v.string(),v.metadata({allOf:[{minimum:1}]}),v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/),v.metadata({type:\'number\',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.finite(),v.minValue(1))),"1"),v.metadata({default:1}))',
    ],
    [
      { allOf: [{ minimum: 1 }, { default: 1 }], 'x-coerce': false },
      "v.optional(v.pipe(v.any(),v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input >= 1))),1)",
    ],
    [{ allOf: [{ $ref: '#/$defs/Anything' }, { default: 1 }] }, 'v.optional(AnythingSchema,1)'],
    // A definition the options don't hold (oas-truth passes none) is not known to read text.
    [{ allOf: [{ $ref: '#/$defs/Missing' }, { default: 1 }] }, 'v.optional(MissingSchema,1)'],
    // A member no wire text reads as is given as itself (#292); one a text reads as, as its text.
    [{ allOf: [{ $ref: '#/$defs/Level' }, { default: 1 }] }, 'v.optional(LevelSchema,1)'],
    [
      { allOf: [{ $ref: '#/$defs/Level' }, { default: 2 }] },
      'v.pipe(v.optional(LevelSchema,"2"),v.metadata({default:2}))',
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, options)).toBe(expected)
  })

  it('keeps the value off the wire', () => {
    expect(valibot({ allOf: [{ type: 'integer' }, { default: 1 }] })).toBe(
      'v.optional(v.pipe(v.number(),v.integer()),1)',
    )
  })
})

describe('#412: a default in an allOf member of its own is wrapped as the node default', () => {
  const integer = 'v.pipe(v.number(),v.integer())'
  const int64Reader =
    'v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n))'
  it.each<[JSONSchema, string]>([
    // The keywords beside the `allOf` are kept, as with the default beside it.
    [
      { allOf: [{ type: 'integer' }, { default: 1 }], description: 'x', 'x-brand': 'B' },
      `v.pipe(v.optional(${integer},1),v.description("x"),v.brand("B"))`,
    ],
    [
      { allOf: [{ type: 'integer' }, { default: 1 }], 'x-fallback': 0 },
      `v.fallback(v.optional(${integer},1),0)`,
    ],
    // The default is read against the node: text of a number is that number, and one the node
    // can't take is dropped.
    [{ allOf: [{ type: 'integer' }, { default: '7' }] }, `v.optional(${integer},7)`],
    [{ allOf: [{ type: 'integer' }, { default: 'abc' }] }, integer],
    [
      { allOf: [{ type: 'integer' }, { type: 'null' }, { default: null }] },
      `v.optional(v.nullable(${integer}),null)`,
    ],
    // A 64-bit integer's default is its bigint.
    [
      { allOf: [{ type: 'integer', format: 'int64' }, { default: 1 }] },
      `v.optional(${int64Reader},1n)`,
    ],
    // The member's default wins over one beside the `allOf`, as in Zod.
    [{ allOf: [{ type: 'integer' }, { default: 2 }], default: 3 }, `v.optional(${integer},2)`],
    // A property whose member default is dropped stays optional, as one whose default beside
    // the `allOf` is dropped does.
    [
      { type: 'object', properties: { a: { allOf: [{ type: 'integer' }, { default: 'abc' }] } } },
      `v.object({a:v.exactOptional(${integer})})`,
    ],
    [
      {
        type: 'object',
        properties: { a: { allOf: [{ type: 'integer' }, { type: 'null' }, { default: null }] } },
      },
      `v.object({a:v.optional(v.nullable(${integer}),null)})`,
    ],
    // So does a `null` default beside an `allOf` that a `{ type: 'null' }` member makes nullable.
    [
      {
        type: 'object',
        properties: { a: { allOf: [{ type: 'integer' }, { type: 'null' }], default: null } },
      },
      `v.object({a:v.optional(v.nullable(${integer}),null)})`,
    ],
    // With no member of a shape, the default still fills the key.
    [{ allOf: [{ default: 1 }] }, 'v.optional(v.any(),1)'],
    [
      { type: 'object', properties: { a: { allOf: [{ default: 1 }] } } },
      'v.object({a:v.optional(v.any(),1)})',
    ],
    // A dropped member default fills no key, so a branch that reads the key is evaluated, as
    // with a dropped default beside the `allOf`.
    [
      {
        type: 'object',
        properties: { a: { allOf: [{ type: 'integer' }, { default: 'abc' }] } },
        if: { properties: { a: { const: 1 } } },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { properties: { b: { type: 'string' } } },
        unevaluatedProperties: false,
      },
      `v.pipe(v.looseObject({a:v.exactOptional(${integer})}),v.check((input)=>(($ifPassed)=>globalThis.Object.keys(input).every((key)=>["a"].includes(key)||($ifPassed&&(["b"].includes(key)))))(v.safeParse(v.object({a:v.exactOptional(v.literal(1))}),input).success)),v.check((input)=>!v.safeParse(v.object({a:v.exactOptional(v.literal(1))}),input).success||v.safeParse(v.object({b:v.exactOptional(v.string())}),input).success))`,
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema)).toBe(expected)
  })

  const integerReader =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())"
  it.each<[JSONSchema, string]>([
    // On the wire the text `null` is read ahead of a nullable `allOf`, as with the default
    // beside it.
    [
      { allOf: [{ type: 'integer' }, { type: 'null' }, { default: 1 }] },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{allOf:[{type:"integer"},{type:"null"}]},{type:"null"}]}),v.transform((input)=>(input==='null'?null:input)),v.nullable(${integerReader})),"1"),v.metadata({default:1}))`,
    ],
    [
      { allOf: [{ type: 'integer' }, { type: 'null' }], default: 1 },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{allOf:[{type:"integer"},{type:"null"}]},{type:"null"}]}),v.transform((input)=>(input==='null'?null:input)),v.nullable(${integerReader})),"1"),v.metadata({default:1}))`,
    ],
    // A fraction is no 64-bit integer, so it is dropped.
    [
      { allOf: [{ type: 'integer', format: 'int64' }, { default: 1.5 }] },
      'v.pipe(v.string(),v.metadata({allOf:[{type:"integer",format:"int64"}]}),v.pipe(v.string(),v.metadata({type:"integer",format:"int64"}),v.pipe(v.string(),v.regex(/^-?\\d+$/),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n))))',
    ],
  ])('valibot(%o) on the wire -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

describe('#409: a default on a union member whose text an earlier member reads', () => {
  const integerMember =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',enum:[1]}),v.transform((input)=>globalThis.Number(input)),v.literal(1))"
  const booleanMember =
    'v.pipe(v.string(),v.metadata({const:true}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input)),v.literal(true)))'
  it.each<[JSONSchema, string]>([
    // The text "1" reads as the earlier "1", so the member also takes its value, and the
    // default is given as that value, as Zod's `.default(1)` returns it.
    [
      { anyOf: [{ const: '1' }, { const: 1 }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{const:1}]}),v.union([v.literal("1"),v.union([${integerMember},v.literal(1)])])),1)`,
    ],
    // "true" reads as the earlier "true", but "yes" still reaches `true`.
    [
      { oneOf: [{ const: 'true' }, { const: true }], default: true },
      `v.optional(v.pipe(v.unknown(),v.metadata({oneOf:[{const:"true"},{const:true}]}),v.union([v.literal("true"),v.union([${booleanMember},v.literal(true)])])),true)`,
    ],
    // The member takes its value with no default too, as a default beside a `$ref` needs.
    [
      { anyOf: [{ const: '1' }, { const: 1 }] },
      `v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{const:1}]}),v.union([v.literal("1"),v.union([${integerMember},v.literal(1)])]))`,
    ],
    // A string member is the text it is read from, so its default stays that text, which the
    // earlier member 1 reads: Valibot cannot tell the value '1' from the wire text "1".
    [
      { anyOf: [{ const: 1 }, { const: '1' }], default: '1' },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:1},{const:"1"}]}),v.union([${integerMember},v.literal("1")])),"1")`,
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

describe('#415: a default beside a $ref, a combinator or an array on the wire', () => {
  const options: EmitOptions = {
    paramIn: 'query',
    definitions: {
      Count: { type: 'integer', 'x-coerce': false },
      Text: { type: 'integer' },
      Level: { type: 'string', enum: ['1', 1, 2] },
    },
  }
  const integerReader =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())"
  const nullReader =
    'v.pipe(v.unknown(),v.metadata({type:"null"}),v.transform((input)=>(input===\'null\'?null:input)),v.null())'
  const arrayOnce =
    'v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]))'
  const valueOrBoolean: JSONSchema = {
    anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'boolean' }],
  }
  const valueOrBooleanReader =
    'v.pipe(v.unknown(),v.metadata({anyOf:[{type:"integer"},{type:"boolean"}]}),v.union([v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input))))]))'
  it.each<[JSONSchema, string]>([
    // A `$ref` reads as its definition, whatever `x-coerce` sits beside it.
    [{ $ref: '#/$defs/Count', default: 1 }, 'v.optional(CountSchema,1)'],
    [
      { $ref: '#/$defs/Text', 'x-coerce': false, default: 1 },
      'v.pipe(v.optional(TextSchema,"1"),v.metadata({default:1}))',
    ],
    // A member no wire text reads as is given as itself (#292); one a text reads as, as its text.
    [{ $ref: '#/$defs/Level', 'x-coerce': false, default: 1 }, 'v.optional(LevelSchema,1)'],
    [
      { $ref: '#/$defs/Level', 'x-coerce': false, default: 2 },
      'v.pipe(v.optional(LevelSchema,"2"),v.metadata({default:2}))',
    ],
    // A definition the options don't hold (oas-truth passes none) is not known to read text.
    [{ $ref: '#/$defs/Missing', default: 1 }, 'v.optional(MissingSchema,1)'],
    // An `allOf` reads as its members, as a default in a member of its own does (#406).
    [
      { allOf: [{ type: 'integer', 'x-coerce': false }], default: 1 },
      'v.optional(v.pipe(v.number(),v.integer()),1)',
    ],
    [
      { allOf: [{ type: 'integer' }], 'x-coerce': false, default: 1 },
      `v.pipe(v.optional(${integerReader},"1"),v.metadata({default:1}))`,
    ],
    // A keyword member the `allOf` leaves a check takes any value, so nothing reads the text.
    [
      { allOf: [{ minimum: 1 }], 'x-coerce': false, default: 1 },
      "v.optional(v.pipe(v.any(),v.check((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input >= 1))),1)",
    ],
    [{ allOf: [], default: 1 }, 'v.optional(v.any(),1)'],
    // A union reads as its members: the value when one takes it.
    [
      { anyOf: [{ type: 'integer', 'x-coerce': false }, { type: 'null' }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{type:"integer"},{type:"null"}]}),v.union([v.pipe(v.number(),v.integer()),${nullReader}])),1)`,
    ],
    [
      { anyOf: [{ type: 'integer' }, { type: 'null' }], 'x-coerce': false, default: 1 },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{type:"integer"},{type:"null"}]}),v.transform((input)=>(input==='null'?null:input)),v.nullable(v.union([${integerReader},${nullReader}]))),"1"),v.metadata({default:1}))`,
    ],
    [
      {
        oneOf: [
          { type: 'integer', 'x-coerce': false },
          { type: 'string', 'x-coerce': false },
        ],
        default: 1,
      },
      'v.optional(v.union([v.pipe(v.number(),v.integer()),v.string()]),1)',
    ],
    // Only one member has to read the default: the first that takes it as it is written.
    [
      { ...valueOrBoolean, default: true },
      `v.pipe(v.optional(${valueOrBooleanReader},"true"),v.metadata({default:true}))`,
    ],
    [{ ...valueOrBoolean, default: 1 }, `v.optional(${valueOrBooleanReader},1)`],
    // Members that take it and read the wire differently leave it to their constraints, so the
    // union spells it as its own `x-coerce` says, as before.
    [
      {
        anyOf: [
          { type: 'integer', minimum: 5 },
          { type: 'integer', 'x-coerce': false },
        ],
        'x-coerce': false,
        default: 1,
      },
      "v.optional(v.union([v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',minimum:5}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(5)),v.pipe(v.number(),v.integer())]),1)",
    ],
    [
      {
        oneOf: [{ type: 'integer', 'x-coerce': false, minimum: 5 }, { type: 'integer' }],
        default: 1,
      },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({oneOf:[{type:"integer",minimum:5},{type:"integer"}]}),v.union([v.pipe(v.number(),v.integer(),v.minValue(5)),${integerReader}])),"1"),v.metadata({default:1}))`,
    ],
    // A definition the options don't hold takes anything, and reads nothing known.
    [
      { anyOf: [{ $ref: '#/$defs/Missing' }, { type: 'integer' }], default: 1 },
      `v.pipe(v.optional(v.union([MissingSchema,${integerReader}]),"1"),v.metadata({default:1}))`,
    ],
    [
      { allOf: [valueOrBoolean, { default: true }] },
      `v.pipe(v.optional(${valueOrBooleanReader},"true"),v.metadata({default:true}))`,
    ],
    [
      { type: 'array', items: valueOrBoolean, default: [true] },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({type:"array",items:{anyOf:[{type:"integer"},{type:"boolean"}]}}),${arrayOnce},v.array(${valueOrBooleanReader})),["true"]),v.metadata({default:[true]}))`,
    ],
    // An array's elements are read by its items, whatever `x-coerce` the array itself carries.
    [
      { type: 'array', items: { type: 'integer' }, 'x-coerce': false, default: [1] },
      `v.pipe(v.optional(v.pipe(v.unknown(),${arrayOnce},v.array(${integerReader})),["1"]),v.metadata({default:[1]}))`,
    ],
    [
      { type: 'array', prefixItems: [{ type: 'integer' }], 'x-coerce': false, default: [1] },
      `v.pipe(v.optional(v.pipe(v.unknown(),${arrayOnce},v.union([v.looseTuple([${integerReader}]),v.strictTuple([])])),["1"]),v.metadata({default:[1]}))`,
    ],
    // A tuple reads its elements by its positions and an `unevaluatedItems` schema, not `items`.
    [
      {
        type: 'array',
        prefixItems: [{ type: 'integer' }],
        items: { type: 'integer', 'x-coerce': false },
        default: [1],
      },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({type:"array",prefixItems:[{type:"integer"}],items:{type:"integer"}}),${arrayOnce},v.union([v.tupleWithRest([${integerReader}],v.pipe(v.number(),v.integer())),v.strictTuple([])])),["1"]),v.metadata({default:[1]}))`,
    ],
    [
      {
        type: 'array',
        prefixItems: [{ type: 'string' }],
        unevaluatedItems: { type: 'integer', 'x-coerce': false },
        default: ['a', 2],
      },
      `v.optional(v.pipe(v.unknown(),v.metadata({type:"array",prefixItems:[{type:"string"}],unevaluatedItems:{type:"integer"}}),${arrayOnce},v.union([v.tupleWithRest([v.string()],v.pipe(v.number(),v.integer())),v.strictTuple([])])),["a",2])`,
    ],
    [
      { type: 'array', items: { type: 'integer', 'x-coerce': false }, default: [1] },
      `v.optional(v.pipe(v.unknown(),v.metadata({type:"array",items:{type:"integer"}}),${arrayOnce},v.array(v.pipe(v.number(),v.integer()))),[1])`,
    ],
    [
      { type: 'array', items: { $ref: '#/$defs/Count' }, default: [1] },
      `v.optional(v.pipe(v.unknown(),${arrayOnce},v.array(CountSchema)),[1])`,
    ],
    [
      { $ref: '#/$defs/List', type: 'array', items: { $ref: '#/$defs/Count', default: 1 } },
      `v.intersect([ListSchema,v.pipe(v.unknown(),${arrayOnce},v.array(v.optional(CountSchema,1)))])`,
    ],
    // #432: the node's own default and the read of a parameter sent once are kept.
    [
      { $ref: '#/$defs/List', type: 'array', items: { $ref: '#/$defs/Count' }, default: [1] },
      `v.optional(v.intersect([ListSchema,v.pipe(v.unknown(),${arrayOnce},v.array(CountSchema))]),[1])`,
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('#421: a default on a union member written as a $ref or a one-value enum', () => {
  const options: EmitOptions = {
    paramIn: 'query',
    definitions: { One: { const: '1' }, Num: { const: 1 } },
  }
  const integerMember =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',enum:[1]}),v.transform((input)=>globalThis.Number(input)),v.literal(1))"
  it.each<[JSONSchema, string]>([
    // A `$ref` reads as the definition it names, so the text "1" reads as `One`, and the
    // member 1 after it takes its value, which the default is given as.
    [
      { anyOf: [{ $ref: '#/$defs/One' }, { const: 1 }], default: 1 },
      `v.optional(v.union([OneSchema,v.union([${integerMember},v.literal(1)])]),1)`,
    ],
    // A member that is a `$ref` takes the value of the definition it names.
    [
      { anyOf: [{ const: '1' }, { $ref: '#/$defs/Num' }], default: 1 },
      'v.optional(v.union([v.literal("1"),v.union([NumSchema,v.literal(1)])]),1)',
    ],
    // A one-value `enum` reads as a `const` of that value, earlier or later.
    [
      { anyOf: [{ enum: ['1'] }, { const: 1 }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{enum:["1"]},{const:1}]}),v.union([v.literal("1"),v.union([${integerMember},v.literal(1)])])),1)`,
    ],
    [
      { anyOf: [{ const: '1' }, { enum: [1] }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{enum:[1]}]}),v.union([v.literal("1"),v.union([${integerMember},v.literal(1)])])),1)`,
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('#423: a default on a union member whose text an earlier member of any kind reads', () => {
  const integerMember = (value: number) =>
    `v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',enum:[${value}]}),v.transform((input)=>globalThis.Number(input)),v.literal(${value}))`
  const integerReader =
    "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())"
  const booleanReader =
    'v.pipe(v.string(),v.metadata({type:"boolean"}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input))))'
  const booleanMember = (value: boolean) =>
    `v.pipe(v.string(),v.metadata({const:${value}}),v.pipe(v.string(),v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),v.transform((input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input)),v.literal(${value})))`
  it.each<[JSONSchema, string]>([
    // The const 1 after the earlier "1" takes its value beside a boolean member, which reads
    // neither "true" nor "false" as another value, so it stays as it is.
    [
      { anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{const:1},{type:"boolean"}]}),v.union([v.literal("1"),v.union([${integerMember(1)},v.literal(1)]),${booleanReader}])),1)`,
    ],
    // A nested union holding the hidden const takes its value, in the member that holds it.
    [
      { anyOf: [{ const: '1' }, { anyOf: [{ const: 1 }, { const: 2 }] }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{anyOf:[{const:1},{const:2}]}]}),v.union([v.literal("1"),v.union([v.pipe(v.unknown(),v.metadata({anyOf:[{const:1},{const:2}]}),v.union([${integerMember(1)},${integerMember(2)}])),v.literal(1)])])),1)`,
    ],
    // A boolean ahead reads "1" as `true`.
    [
      { anyOf: [{ type: 'boolean' }, { const: 1 }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{type:"boolean"},{const:1}]}),v.union([${booleanReader},v.union([${integerMember(1)},v.literal(1)])])),1)`,
    ],
    // A const ahead shadows the integer it spells, and the boolean spelling it is.
    [
      { anyOf: [{ const: '1' }, { type: 'integer' }], default: 1 },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{type:"integer"}]}),v.union([v.literal("1"),v.union([${integerReader},v.literal(1)])])),1)`,
    ],
    [
      { anyOf: [{ const: 'false' }, { type: 'boolean' }], default: false },
      `v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"false"},{type:"boolean"}]}),v.union([v.literal("false"),v.union([${booleanReader},v.literal(false)])])),false)`,
    ],
    // `true` and `false` both: a boolean const reads "1" as `true`, and "0" as `false`.
    [
      { anyOf: [{ const: true }, { const: false }, { type: 'integer' }] },
      `v.pipe(v.unknown(),v.metadata({anyOf:[{const:true},{const:false},{type:"integer"}]}),v.union([${booleanMember(true)},${booleanMember(false)},v.union([${integerReader},v.literal(1),v.literal(0)])]))`,
    ],
    // A default a text reads back as stays that text.
    [
      { anyOf: [{ const: '1' }, { type: 'integer' }], default: 2 },
      `v.pipe(v.optional(v.pipe(v.unknown(),v.metadata({anyOf:[{const:"1"},{type:"integer"}]}),v.union([v.literal("1"),v.union([${integerReader},v.literal(1)])])),"2"),v.metadata({default:2}))`,
    ],
  ])('valibot(%o) -> %s', (schema, expected) => {
    expect(valibot(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

// #336 review: a dropped digits default leaves the property optional, with no default.
describe('a digits default an allOf member reads as a number', () => {
  it('keeps the property optional', () => {
    const output = valibot({
      type: 'object',
      properties: {
        a: {
          allOf: [{ type: 'integer', format: 'int64' }, { type: 'number' }],
          default: '9223372036854775807',
        },
      },
    })
    // The property is left to the object's wrapper: it may be left out, with no default.
    expect(output).toBe(
      'v.object({a:v.exactOptional(v.intersect([v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n)),v.number()]))})',
    )
  })
})

// #436: the text `null` is read ahead of a `$ref`, a combinator or an array by what it
// holds, as its default is spelled, not by the `x-coerce` beside it.
describe('the text null ahead of a $ref, a combinator or an array on the wire', () => {
  const definitions = {
    Text: { type: 'integer' },
    Raw: { type: 'integer', 'x-coerce': false },
  } satisfies { [name: string]: JSONSchema }
  const emit = (schema: JSONSchema) =>
    valibot(schema, 'Schema', false, { paramIn: 'query', definitions })
  it.each<[JSONSchema, string]>([
    [
      { $ref: '#/$defs/Text', nullable: true },
      "v.pipe(v.unknown(),v.transform((input)=>(input==='null'?null:input)),v.nullable(TextSchema))",
    ],
    [
      { $ref: '#/$defs/Text', nullable: true, 'x-coerce': false },
      "v.pipe(v.unknown(),v.transform((input)=>(input==='null'?null:input)),v.nullable(TextSchema))",
    ],
    [
      { type: ['array', 'null'], items: { type: 'integer' }, 'x-coerce': false },
      'v.pipe(v.unknown(),v.metadata({type:["array","null"],items:{type:"integer"}}),v.transform((input)=>(input===\'null\'?null:input)),v.nullable(v.pipe(v.unknown(),v.transform((input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input])),v.array(v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:\'integer\'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())))))',
    ],
  ])('%o reads it, as what it holds reads text', (schema, expected) => {
    expect(emit(schema)).toBe(expected)
  })

  it.each<[JSONSchema, string]>([
    [{ $ref: '#/$defs/Raw', nullable: true }, 'v.nullable(RawSchema)'],
    [
      { type: ['integer', 'null'], 'x-coerce': false },
      'v.nullable(v.pipe(v.number(),v.integer()))',
    ],
  ])('%o does not, as what it holds takes the value', (schema, expected) => {
    expect(emit(schema)).toBe(expected)
  })
})

describe('per-keyword messages on an untyped object-key check (#375)', () => {
  it("checks each keyword on its own, under its own message or the node's", () => {
    expect(
      valibot({
        minProperties: 1,
        maxProperties: 2,
        'x-minProperties-message': 'need one',
        'x-error-message': 'bad',
      }),
    ).toBe(
      `v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length>=1)),input).success,"need one"),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length<=2)),input).success,"bad"))`,
    )
  })

  it('stays one check with no per-keyword message', () => {
    expect(valibot({ minProperties: 1, maxProperties: 2, 'x-error-message': 'bad' })).toBe(
      `v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length>=1),v.check((input)=>globalThis.Object.keys(input).length<=2)),input).success,"bad"))`,
    )
  })
})

describe('a key refused beside a combinator is reported at its path (#333)', () => {
  const node: JSONSchema = {
    type: 'object',
    properties: { a: { type: 'string' } },
    additionalProperties: { type: 'integer' },
    anyOf: [{ required: ['a'] }, { required: ['b'] }],
  }
  it('runs the key check on the input, and adds each issue under the key', () => {
    expect(valibot(node)).toBe(
      "v.intersect([v.intersect([v.looseObject({a:v.exactOptional(v.string())}),v.union([v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>[\"a\"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success)),v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>[\"b\"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success))]) as v.GenericSchema<unknown>]),v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;for(const [k,val] of globalThis.Object.entries(o)){if(!([\"a\"].includes(k))){const result=v.safeParse(v.pipe(v.number(),v.integer()),val);if(!result.success){for(const issue of result.issues){addIssue({message:issue.message,path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val},...(issue.path??[])]})}}}}}),v.union([v.custom<unknown>((input) => typeof input !== 'object' || input === null || globalThis.Array.isArray(input)),v.object({})]))])",
    )
  })

  it('falls back to x-error-message for the refused key', () => {
    expect(valibot({ ...node, additionalProperties: false, 'x-error-message': 'bad' })).toBe(
      "v.intersect([v.intersect([v.looseObject({a:v.exactOptional(v.string())}),v.union([v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>[\"a\"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success)),v.pipe(v.any(),v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>[\"b\"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success))],\"bad\") as v.GenericSchema<unknown>]),v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;for(const [k,val] of globalThis.Object.entries(o)){if(!([\"a\"].includes(k))){addIssue({message:\"bad\",path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}}}),v.union([v.custom<unknown>((input) => typeof input !== 'object' || input === null || globalThis.Array.isArray(input)),v.object({})]))])",
    )
  })
})

describe('a keyword with no message of its own reports x-error-message (#358)', () => {
  it.each<[JSONSchema, string]>([
    [
      {
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 3,
        uniqueItems: true,
        'x-error-message': 'bad',
      },
      'v.pipe(v.array(v.string(),"bad"),v.minLength(1,"bad"),v.maxLength(3,"bad"),v.check((input) => new globalThis.Set(input).size === input.length,"bad"))',
    ],
    [
      {
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        'x-minItems-message': 'one',
        'x-error-message': 'bad',
      },
      'v.pipe(v.array(v.string(),"bad"),v.minLength(1,"one"))',
    ],
    [
      { type: 'string', minLength: 2, pattern: '^a', 'x-error-message': 'bad' },
      'v.pipe(v.string("bad"),v.regex(/^a/,"bad"),v.minCodePoints(2,"bad"))',
    ],
    [
      {
        type: 'number',
        minimum: 1,
        multipleOf: 2,
        'x-maximum-message': 'big',
        maximum: 9,
        'x-error-message': 'bad',
      },
      'v.pipe(v.number("bad"),v.minValue(1,"bad"),v.maxValue(9,"big"),v.multipleOf(2,"bad"))',
    ],
  ])('valibot(%j) → %s', (schema, expected) => {
    expect(valibot(schema)).toBe(expected)
  })
})
