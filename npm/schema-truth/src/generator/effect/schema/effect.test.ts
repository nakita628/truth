import { describe, expect, it } from 'vite-plus/test'

import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { schemaToEffect } from '../index.js'
import { effect } from './effect.js'

describe('effect', () => {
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
        'Schema.Array(TestSchema)',
      ],
      [{ $ref: '#/components/schemas/Test', nullable: true }, 'Schema.NullOr(TestSchema)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })

    describe('isEffect=true', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/Test' }, 'Schema.suspend(() => TestSchema)'],
        [{ $ref: '#/definitions/Test' }, 'Schema.suspend(() => TestSchema)'],
      ])('effect(%o, "Schema", true) → %s', (input, expected) => {
        expect(effect(input, 'Schema', true)).toBe(expected)
      })
    })

    describe('self-referencing', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/Tree' }, 'Schema.suspend(() => TreeSchema)'],
      ])('effect(%o, "Tree") → %s', (input, expected) => {
        expect(effect(input, 'Tree')).toBe(expected)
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
        'Schema.NullOr(Schema.Union([Schema.Struct({kind:Schema.Literal("A")}),Schema.Struct({kind:Schema.Literal("B")})]))',
      ],
      [
        {
          type: 'object',
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'Schema.Union([ASchema,BSchema])',
      ],
      [
        {
          type: 'object',
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
          nullable: true,
        },
        'Schema.NullOr(Schema.Union([ASchema,BSchema]))',
      ],
      [
        {
          type: ['object', 'null'],
          oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'Schema.NullOr(Schema.Union([ASchema,BSchema]))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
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
        'Schema.NullOr(Schema.Union([Schema.Struct({kind:Schema.Literal("A")}),Schema.Struct({kind:Schema.Literal("B")})]))',
      ],
      [
        {
          type: 'object',
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'Schema.Union([ASchema,BSchema])',
      ],
      [
        {
          type: 'object',
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
          nullable: true,
        },
        'Schema.NullOr(Schema.Union([ASchema,BSchema]))',
      ],
      [
        {
          type: ['object', 'null'],
          anyOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        },
        'Schema.NullOr(Schema.Union([ASchema,BSchema]))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('allOf', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: { type: 'string' },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: { type: 'string' },
              },
            },
          ],
        },
        'Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields})',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: { type: 'string' },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: { type: 'string' },
              },
            },
          ],
          nullable: true,
        },
        'Schema.NullOr(Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields}))',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: {
                a: { type: 'string' },
              },
            },
            {
              type: 'object',
              required: ['b'],
              properties: {
                b: { type: 'string' },
              },
            },
          ],
          type: ['null'],
        },
        'Schema.NullOr(Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields}))',
      ],
      [
        {
          allOf: [
            { $ref: '#/components/schemas/GeoJsonObject' },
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
            },
          ],
        },
        'GeoJsonObjectSchema.check(Schema.makeFilter((input)=>Schema.is(Schema.Struct({type:Schema.Literals(["Point","MultiPoint","LineString","MultiLineString","Polygon","MultiPolygon","GeometryCollection"])}))(input)))',
      ],
      [
        {
          allOf: [
            {
              type: 'object',
              required: ['a'],
              properties: { a: { type: 'string' } },
            },
            { default: { a: 'hello' } },
          ],
        },
        'Schema.Struct({a:Schema.String}).pipe(Schema.withDecodingDefault(Effect.succeed({"a":"hello"})))',
      ],
      // #438: a member's default is wrapped as one beside the `allOf` is: read for the
      // type the members give, dropped when they cannot take it, and annotated.
      [
        { allOf: [{ type: 'integer' }, { default: '3' }], description: 'x' },
        'Schema.Number.check(Schema.isInt()).pipe(Schema.withDecodingDefault(Effect.succeed(3))).annotate({description:"x"})',
      ],
      [
        { allOf: [{ type: 'string', enum: ['a', 'b'] }, { default: 'c' }] },
        'Schema.Literals(["a","b"])',
      ],
      [
        { allOf: [{ type: 'string' }, { default: 'member' }], default: 'beside' },
        'Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("member")))',
      ],
      // 3+ element allOf is left-folded into nested binary Schema.extend because
      // effect's `Schema.extend(a, b)` API is strictly 2-ary.
      // Flat `Schema.extend(a, b, c)` was emitted before but errored at runtime.
      [
        {
          allOf: [
            { type: 'object', required: ['a'], properties: { a: { type: 'string' } } },
            { type: 'object', required: ['b'], properties: { b: { type: 'string' } } },
            { type: 'object', required: ['c'], properties: { c: { type: 'string' } } },
          ],
        },
        'Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields,...Schema.Struct({c:Schema.String}).fields})',
      ],
      [
        {
          allOf: [
            { type: 'object', required: ['a'], properties: { a: { type: 'string' } } },
            { type: 'object', required: ['b'], properties: { b: { type: 'string' } } },
            { type: 'object', required: ['c'], properties: { c: { type: 'string' } } },
            { type: 'object', required: ['d'], properties: { d: { type: 'string' } } },
          ],
        },
        'Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields,...Schema.Struct({c:Schema.String}).fields,...Schema.Struct({d:Schema.String}).fields})',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('not', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { not: { type: 'string' } },
        "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'string'))",
      ],
      [
        { not: { type: 'integer' } },
        "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'number' || !globalThis.Number.isInteger(input)))",
      ],
      [
        { not: { type: 'boolean' } },
        "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'boolean'))",
      ],
      [
        { not: { type: 'string' }, nullable: true },
        "Schema.NullOr(Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'string')))",
      ],
      [
        { not: { type: 'string' }, type: ['null'] },
        "Schema.Null.check(Schema.makeFilter((input) => typeof input !== 'string'))",
      ],
      [{ not: { const: 42 } }, 'Schema.Unknown.check(Schema.makeFilter((input) => input !== 42))'],
      [
        { not: { enum: ['a', 'b'] } },
        'Schema.Unknown.check(Schema.makeFilter((input) => !["a","b"].some((item) => item === input)))',
      ],
      [
        { type: 'integer', format: 'int64', not: { enum: [0] } },
        'Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n})).check(Schema.makeFilter((input) => ![0n].some((item) => item === input)))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('const', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ const: 'fixed' }, 'Schema.Literal("fixed")'],
      [{ const: 'fixed', nullable: true }, 'Schema.NullOr(Schema.Literal("fixed"))'],
      [{ type: ['null'], const: 'fixed' }, 'Schema.NullOr(Schema.Literal("fixed"))'],
      [{ const: 42 }, 'Schema.Literal(42)'],
      [{ const: true }, 'Schema.Literal(true)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('enum', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ enum: ['A', 'B'] }, 'Schema.Literals(["A","B"])'],
      [
        { enum: ['A', 'B'], type: ['string'], nullable: true },
        'Schema.NullOr(Schema.Literals(["A","B"]))',
      ],
      [{ enum: ['A', 'B'], type: ['string', 'null'] }, 'Schema.NullOr(Schema.Literals(["A","B"]))'],
      [{ enum: [1, 2] }, 'Schema.Literals([1,2])'],
      [{ enum: [1, 2], type: ['number'], nullable: true }, 'Schema.NullOr(Schema.Literals([1,2]))'],
      [{ enum: [1, 2], type: ['number', 'null'] }, 'Schema.NullOr(Schema.Literals([1,2]))'],
      [{ enum: [true, false] }, 'Schema.Literals([true,false])'],
      [
        { enum: [true, false], type: ['boolean'], nullable: true },
        'Schema.NullOr(Schema.Literals([true,false]))',
      ],
      [
        { enum: [true, false], type: ['boolean', 'null'] },
        'Schema.NullOr(Schema.Literals([true,false]))',
      ],
      [{ enum: [null] }, 'Schema.Null'],
      [{ enum: [null], type: ['null'] }, 'Schema.NullOr(Schema.Null)'],
      // #20: `Schema.Literals` takes no `null`; `Schema.NullOr` adds it once.
      [
        { type: ['string', 'null'], enum: ['a', 'b', null] },
        'Schema.NullOr(Schema.Literals(["a","b"]))',
      ],
      [{ enum: ['a', 'b', null] }, 'Schema.NullOr(Schema.Literals(["a","b"]))'],
      [{ enum: ['abc'] }, 'Schema.Literal("abc")'],
      [{ enum: ['abc'], type: ['string'], nullable: true }, 'Schema.NullOr(Schema.Literal("abc"))'],
      [{ enum: ['abc'], type: ['string', 'null'] }, 'Schema.NullOr(Schema.Literal("abc"))'],
      [{ type: 'array', enum: [[1, 2]] }, 'Schema.Tuple([Schema.Literal(1),Schema.Literal(2)])'],
      [
        { type: 'array', nullable: true, enum: [[1, 2]] },
        'Schema.NullOr(Schema.Tuple([Schema.Literal(1),Schema.Literal(2)]))',
      ],
      [
        { type: ['array', 'null'], enum: [[1, 2]] },
        'Schema.NullOr(Schema.Tuple([Schema.Literal(1),Schema.Literal(2)]))',
      ],
      [
        {
          type: 'array',
          enum: [
            [1, 2],
            [3, 4],
          ],
        },
        'Schema.Union([Schema.Tuple([Schema.Literal(1),Schema.Literal(2)]),Schema.Tuple([Schema.Literal(3),Schema.Literal(4)])])',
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
        'Schema.NullOr(Schema.Union([Schema.Tuple([Schema.Literal(1),Schema.Literal(2)]),Schema.Tuple([Schema.Literal(3),Schema.Literal(4)])]))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('string', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'string' }, 'Schema.String'],
      [{ type: ['string'], nullable: true }, 'Schema.NullOr(Schema.String)'],
      [{ type: ['string', 'null'] }, 'Schema.NullOr(Schema.String)'],
      [{ type: 'string', minLength: 1 }, 'Schema.String.check(Schema.isMinCodePoints(1))'],
      [{ type: 'string', maxLength: 10 }, 'Schema.String.check(Schema.isMaxCodePoints(10))'],
      [
        { type: 'string', minLength: 1, maxLength: 10 },
        'Schema.String.check(Schema.isMinCodePoints(1),Schema.isMaxCodePoints(10))',
      ],
      [
        { type: 'string', minLength: 5, maxLength: 5 },
        'Schema.String.check(Schema.isBetweenCodePoints(5,5))',
      ],
      [{ type: 'string', pattern: '^\\w+$' }, 'Schema.String.check(Schema.isPattern(/^\\w+$/))'],
      [
        { type: 'string', default: 'test' },
        'Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("test")))',
      ],
      [
        { type: 'string', default: 'test', nullable: true },
        'Schema.NullOr(Schema.String).pipe(Schema.withDecodingDefault(Effect.succeed("test")))',
      ],
      [
        { type: ['string', 'null'], default: 'test' },
        'Schema.NullOr(Schema.String).pipe(Schema.withDecodingDefault(Effect.succeed("test")))',
      ],
      [
        { type: 'object', default: { key: 'defaultValue' } },
        'Schema.Record(Schema.String,Schema.Unknown).pipe(Schema.withDecodingDefault(Effect.succeed({"key":"defaultValue"})))',
      ],
      [
        { type: 'string', format: 'email' },
        'Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$/))',
      ],
      [{ type: 'string', format: 'uuid' }, 'Schema.String.check(Schema.isUUID())'],
      [{ type: 'string', format: 'ulid' }, 'Schema.String.check(Schema.isULID())'],
      [
        { type: 'string', format: 'uri' },
        'Schema.String.check(Schema.makeFilter((input)=>globalThis.URL.canParse(input)))',
      ],
      [
        { type: 'string', format: 'ipv4' },
        'Schema.String.check(Schema.isPattern(/^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/))',
      ],
      [
        { type: 'string', format: 'ipv6' },
        'Schema.String.check(Schema.isPattern(/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/))',
      ],
      [
        { type: 'string', format: 'date-time' },
        'Schema.String.check(Schema.isPattern(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/))',
      ],
      [
        { type: 'string', format: 'date' },
        'Schema.String.check(Schema.isPattern(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/))',
      ],
      [
        { type: 'string', format: 'time' },
        'Schema.String.check(Schema.isPattern(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
      [
        { type: 'string', format: 'uuid', nullable: true },
        'Schema.NullOr(Schema.String.check(Schema.isUUID()))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('number', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'number' }, 'Schema.Number'],
      [{ type: ['number'], nullable: true }, 'Schema.NullOr(Schema.Number)'],
      [{ type: ['number', 'null'] }, 'Schema.NullOr(Schema.Number)'],
      [{ type: 'number', minimum: 0 }, 'Schema.Number.check(Schema.isGreaterThanOrEqualTo(0))'],
      [{ type: 'number', minimum: 100 }, 'Schema.Number.check(Schema.isGreaterThanOrEqualTo(100))'],
      [{ type: 'number', maximum: 100 }, 'Schema.Number.check(Schema.isLessThanOrEqualTo(100))'],
      [{ type: 'number', maximum: 0 }, 'Schema.Number.check(Schema.isLessThanOrEqualTo(0))'],
      [{ type: 'number', multipleOf: 2 }, 'Schema.Number.check(Schema.isMultipleOf(2))'],
      [
        { type: 'number', minimum: 0, maximum: 100 },
        'Schema.Number.check(Schema.isGreaterThanOrEqualTo(0),Schema.isLessThanOrEqualTo(100))',
      ],
      [
        { type: 'number', default: 100 },
        'Schema.Number.pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [
        { type: 'number', default: 100, nullable: true },
        'Schema.NullOr(Schema.Number).pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [
        { type: ['number', 'null'], default: 100 },
        'Schema.NullOr(Schema.Number).pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [{ type: 'number', exclusiveMinimum: 5 }, 'Schema.Number.check(Schema.isGreaterThan(5))'],
      [{ type: 'number', exclusiveMaximum: 10 }, 'Schema.Number.check(Schema.isLessThan(10))'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('integer', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'integer' }, 'Schema.Number.check(Schema.isInt())'],
      [{ type: ['integer'], nullable: true }, 'Schema.NullOr(Schema.Number.check(Schema.isInt()))'],
      [{ type: ['integer', 'null'] }, 'Schema.NullOr(Schema.Number.check(Schema.isInt()))'],
      [
        { type: 'integer', minimum: 0 },
        'Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(0))',
      ],
      [
        { type: 'integer', minimum: 100 },
        'Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(100))',
      ],
      [
        { type: 'integer', maximum: 100 },
        'Schema.Number.check(Schema.isInt(),Schema.isLessThanOrEqualTo(100))',
      ],
      [
        { type: 'integer', maximum: 0 },
        'Schema.Number.check(Schema.isInt(),Schema.isLessThanOrEqualTo(0))',
      ],
      [
        { type: 'integer', multipleOf: 2 },
        'Schema.Number.check(Schema.isInt(),Schema.isMultipleOf(2))',
      ],
      [
        { type: 'integer', default: 100 },
        'Schema.Number.check(Schema.isInt()).pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [
        { type: 'integer', default: 100, nullable: true },
        'Schema.NullOr(Schema.Number.check(Schema.isInt())).pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [
        { type: ['integer', 'null'], default: 100 },
        'Schema.NullOr(Schema.Number.check(Schema.isInt())).pipe(Schema.withDecodingDefault(Effect.succeed(100)))',
      ],
      [
        { type: 'integer', exclusiveMinimum: 5 },
        'Schema.Number.check(Schema.isInt(),Schema.isGreaterThan(5))',
      ],
      [
        { type: 'integer', exclusiveMaximum: 10 },
        'Schema.Number.check(Schema.isInt(),Schema.isLessThan(10))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })

    describe('format: bigint', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ type: 'integer', format: 'bigint' }, 'Schema.BigInt'],
        [{ type: 'integer', format: 'bigint', nullable: true }, 'Schema.NullOr(Schema.BigInt)'],
        [{ type: ['integer', 'null'], format: 'bigint' }, 'Schema.NullOr(Schema.BigInt)'],
        [
          { type: 'integer', format: 'bigint', minimum: 0 },
          'Schema.BigInt.check(Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(0)))',
        ],
        [
          { type: 'integer', format: 'bigint', maximum: 100 },
          'Schema.BigInt.check(Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(100)))',
        ],
        [
          { type: 'integer', format: 'bigint', minimum: 0, maximum: 100 },
          'Schema.BigInt.check(Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(0)),Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(100)))',
        ],
      ])('effect(%o) → %s', (input, expected) => {
        expect(effect(input)).toBe(expected)
      })
    })
  })

  describe('boolean', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'boolean' }, 'Schema.Boolean'],
      [{ type: ['boolean'], nullable: true }, 'Schema.NullOr(Schema.Boolean)'],
      [{ type: ['boolean', 'null'] }, 'Schema.NullOr(Schema.Boolean)'],
      [
        { type: 'boolean', default: true },
        'Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(true)))',
      ],
      [
        { type: 'boolean', default: false },
        'Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(false)))',
      ],
      [{ type: 'boolean', nullable: true }, 'Schema.NullOr(Schema.Boolean)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('array', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'array', items: { type: 'string' } }, 'Schema.Array(Schema.String)'],
      [
        { type: 'array', items: { type: 'string', nullable: true } },
        'Schema.Array(Schema.NullOr(Schema.String))',
      ],
      [
        { type: 'array', items: { type: ['string', 'null'] } },
        'Schema.Array(Schema.NullOr(Schema.String))',
      ],
      [
        { type: 'array', nullable: true, items: { type: ['string', 'null'] } },
        'Schema.NullOr(Schema.Array(Schema.NullOr(Schema.String)))',
      ],
      [{ type: 'array', items: { type: 'number' } }, 'Schema.Array(Schema.Number)'],
      [{ type: 'array', items: { type: 'boolean' } }, 'Schema.Array(Schema.Boolean)'],
      [
        { type: 'array', items: { type: 'string' }, minItems: 1 },
        'Schema.Array(Schema.String).check(Schema.isMinLength(1))',
      ],
      [
        { type: 'array', items: { type: 'string' }, maxItems: 10 },
        'Schema.Array(Schema.String).check(Schema.isMaxLength(10))',
      ],
      [
        { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 10 },
        'Schema.Array(Schema.String).check(Schema.isMinLength(1),Schema.isMaxLength(10))',
      ],
      [
        { type: 'array', items: { type: 'string' }, minItems: 5, maxItems: 5 },
        'Schema.Array(Schema.String).check(Schema.isBetweenLength(5,5))',
      ],
      [
        {
          type: 'array',
          items: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        'Schema.Array(Schema.Array(Schema.String))',
      ],
      [
        {
          type: 'array',
          items: {
            anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }],
          },
        },
        'Schema.Array(Schema.Union([Schema.String,Schema.Number,Schema.Boolean]))',
      ],
      [
        { type: 'array', nullable: true, items: { type: 'string' } },
        'Schema.NullOr(Schema.Array(Schema.String))',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('object', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'object' }, 'Schema.Record(Schema.String,Schema.Unknown)'],
      [
        { type: 'object', nullable: true },
        'Schema.NullOr(Schema.Record(Schema.String,Schema.Unknown))',
      ],
      [{ type: ['object', 'null'] }, 'Schema.NullOr(Schema.Record(Schema.String,Schema.Unknown))'],
      [
        {
          type: 'object',
          properties: { foo: { type: 'string' } },
          required: ['foo'],
        },
        'Schema.Struct({foo:Schema.String})',
      ],
      [
        {
          type: 'object',
          properties: { foo: { type: 'string' } },
          required: ['foo'],
          nullable: true,
        },
        'Schema.NullOr(Schema.Struct({foo:Schema.String}))',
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
        'Schema.Struct({name:Schema.String,age:Schema.optionalKey(Schema.Number.check(Schema.isInt()))})',
      ],
      [
        {
          type: 'object',
          properties: {
            name: { type: 'string' },
            age: { type: 'integer' },
          },
        },
        'Schema.Struct({name:Schema.optionalKey(Schema.String),age:Schema.optionalKey(Schema.Number.check(Schema.isInt()))})',
      ],
      [
        {
          type: 'object',
          additionalProperties: { type: 'string' },
        },
        'Schema.Record(Schema.String,Schema.String)',
      ],
      [
        {
          type: 'object',
          additionalProperties: true,
        },
        'Schema.Record(Schema.String,Schema.Unknown)',
      ],
      [
        {
          type: 'object',
          properties: {
            test: { type: 'string' },
          },
          required: ['test'],
          additionalProperties: true,
        },
        'Schema.StructWithRest(Schema.Struct({test:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)])',
      ],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('date', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'date' }, 'Schema.Date'],
      [{ type: 'date', nullable: true }, 'Schema.NullOr(Schema.Date)'],
      [{ type: ['date', 'null'] }, 'Schema.NullOr(Schema.Date)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('null', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{ type: 'null' }, 'Schema.Null'],
      [{ type: 'null', nullable: true }, 'Schema.Null'],
      [{ type: ['null'] }, 'Schema.Null'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('any/unknown', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [{}, 'Schema.Unknown'],
      [{ nullable: true }, 'Schema.NullOr(Schema.Unknown)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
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
        [{ type: 'array', items: { $ref: '#/components/schemas/Pet' } }, 'Schema.Array(PetSchema)'],
        [{ $ref: '#/definitions/Address' }, 'AddressSchema'],
        [{ $ref: '#/$defs/Address' }, 'AddressSchema'],
      ])('effect(%o, "Schema", false, { openapi: true }) → %s', (input, expected) => {
        expect(effect(input, 'Schema', false, { openapi: true })).toBe(expected)
      })
    })

    describe('ref with openapi and isEffect', () => {
      it.concurrent.each<[JSONSchema, string]>([
        [{ $ref: '#/components/schemas/User' }, 'Schema.suspend(() => UserSchema)'],
        [{ $ref: '#/components/parameters/UserId' }, 'Schema.suspend(() => UserIdParamsSchema)'],
        [{ $ref: '#/components/schemas/Tree' }, 'Schema.suspend(() => TreeSchema)'],
      ])('effect(%o, "TreeSchema", true, { openapi: true }) → %s', (input, expected) => {
        expect(effect(input, 'TreeSchema', true, { openapi: true })).toBe(expected)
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
        expect(effect(schema, 'Schema', false, { openapi: true })).toBe(
          'Schema.Struct({pet:PetSchema,owner:Schema.optionalKey(UserProfileSchema)})',
        )
      })
    })

    describe('combinators with openapi refs', () => {
      it('should resolve oneOf $refs with OpenAPI suffixes', () => {
        const schema: JSONSchema = {
          oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        }
        expect(effect(schema, 'Schema', false, { openapi: true })).toBe(
          'Schema.Union([CatSchema,DogSchema])',
        )
      })
    })

    describe('openapi edge cases', () => {
      it.concurrent.each<[JSONSchema, string, string]>([
        // Self-reference: resolved name equals rootName
        [{ $ref: '#/components/schemas/User' }, 'UserSchema', 'Schema.suspend(() => UserSchema)'],
        // Nullable ref with openapi (double-wrapped: ref() wraps, then effect() wraps again)
        [
          { $ref: '#/components/schemas/Pet', nullable: true },
          'TestSchema',
          'Schema.NullOr(PetSchema)',
        ],
        // allOf with openapi ref
        [{ allOf: [{ $ref: '#/components/schemas/Base' }] }, 'TestSchema', 'BaseSchema'],
        // anyOf with openapi ref and inline
        [
          { anyOf: [{ $ref: '#/components/schemas/A' }, { type: 'string' }] },
          'TestSchema',
          'Schema.Union([ASchema,Schema.String])',
        ],
        // URL-encoded $ref with openapi
        [{ $ref: '#/components/schemas/My%20Schema' }, 'TestSchema', 'MySchemaSchema'],
      ])('effect(%o, %s, false, { openapi: true }) → %s', (input, rootName, expected) => {
        expect(effect(input, rootName, false, { openapi: true })).toBe(expected)
      })
    })
  })

  describe('ref edge cases (non-openapi)', () => {
    it.concurrent.each<[JSONSchema, string]>([
      // Relative reference (#SomeRef)
      [{ $ref: '#SomeRef' }, 'SomeRefSchema'],
      // External file with fragment
      [{ $ref: 'other.json#/definitions/Foo' }, 'Schema.Unknown'],
      // HTTP URL reference with .json
      [{ $ref: 'https://example.com/schemas/User.json' }, 'User'],
      // HTTP URL without .json
      [{ $ref: 'https://example.com/schemas/User' }, 'User'],
      // Fallback to unknown (no # and no http)
      [{ $ref: 'relative/path' }, 'Schema.Unknown'],
      // Self reference #
      [{ $ref: '#' }, 'Schema.suspend(() => Schema)'],
    ])('effect(%o) → %s', (input, expected) => {
      expect(effect(input)).toBe(expected)
    })
  })

  describe('empty combinators', () => {
    it('should handle empty oneOf', () => {
      expect(effect({ oneOf: [] })).toBe('Schema.Unknown')
    })

    it('should handle empty anyOf', () => {
      expect(effect({ anyOf: [] })).toBe('Schema.Unknown')
    })
  })

  describe('wrap edge cases', () => {
    it('should handle nullable via type array with null', () => {
      expect(effect({ type: ['string', 'null'] })).toBe('Schema.NullOr(Schema.String)')
    })

    it('should handle default with nullable', () => {
      expect(effect({ type: 'string', nullable: true, default: 'x' })).toBe(
        'Schema.NullOr(Schema.String).pipe(Schema.withDecodingDefault(Effect.succeed("x")))',
      )
    })
  })

  describe('code-emitting extensions (unsafeCodeExtensions)', () => {
    const unsafe = { unsafeCodeExtensions: true }

    it('appends x-filter chain to the schema', () => {
      expect(
        effect(
          {
            type: 'string',
            'x-filter': '.pipe(Schema.filter((input) => input.length > 0))',
          },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('Schema.String.pipe(Schema.filter((input) => input.length > 0))')
    })

    it('appends x-transform chain', () => {
      expect(
        effect(
          { type: 'string', 'x-transform': '.pipe(Schema.transform(Schema.String, ...))' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('Schema.String.pipe(Schema.transform(Schema.String, ...))')
    })

    it('silently ignores x-filter without flag', () => {
      expect(
        effect({ type: 'string', 'x-filter': '.pipe(Schema.filter((input) => input.length > 0))' }),
      ).toBe('Schema.String')
    })

    it('silently ignores denylisted code', () => {
      expect(
        effect(
          { type: 'string', 'x-filter': '.pipe(Schema.filter((input) => eval(input)))' },
          'Schema',
          false,
          unsafe,
        ),
      ).toBe('Schema.String')
    })
  })

  describe('x-brand', () => {
    it('should add Schema.brand() for string', () => {
      expect(effect({ type: 'string', 'x-brand': 'UserId' })).toBe(
        'Schema.String.pipe(Schema.brand("UserId"))',
      )
    })

    it('should add Schema.brand() for number with constraints', () => {
      expect(effect({ type: 'number', minimum: 0, 'x-brand': 'Price' })).toBe(
        'Schema.Number.check(Schema.isGreaterThanOrEqualTo(0)).pipe(Schema.brand("Price"))',
      )
    })

    it('should add Schema.brand() after Schema.NullOr()', () => {
      expect(effect({ type: 'string', nullable: true, 'x-brand': 'Email' })).toBe(
        'Schema.NullOr(Schema.String).pipe(Schema.brand("Email"))',
      )
    })

    it('should add Schema.brand() inside Schema.optionalWith()', () => {
      // Schema.brand requires a Schema; optionalWith returns a PropertySignature.
      // Brand must wrap the inner Schema before optionalWith makes it optional.
      expect(effect({ type: 'string', default: 'foo', 'x-brand': 'Name' })).toBe(
        'Schema.String.pipe(Schema.brand("Name")).pipe(Schema.withDecodingDefault(Effect.succeed("foo")))',
      )
    })

    it('should add Schema.brand() for integer', () => {
      expect(effect({ type: 'integer', minimum: 0, 'x-brand': 'Quantity' })).toBe(
        'Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(0)).pipe(Schema.brand("Quantity"))',
      )
    })

    it('should add Schema.brand() for array', () => {
      expect(
        effect({ type: 'array', items: { type: 'string' }, minItems: 1, 'x-brand': 'Tags' }),
      ).toBe('Schema.Array(Schema.String).check(Schema.isMinLength(1)).pipe(Schema.brand("Tags"))')
    })
  })

  describe('x-prefixItems-message', () => {
    it('wraps tuple with transformOrFail that rewrites element-level messages', () => {
      expect(
        effect({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'number' }],
          'x-prefixItems-message': 'bad tuple',
        }),
      ).toBe(
        'Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String),Schema.optionalKey(Schema.Number)]),[Schema.Unknown]))(input),{message:"bad tuple"})).pipe(Schema.decodeTo(Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String),Schema.optionalKey(Schema.Number)]),[Schema.Unknown])))',
      )
    })
  })

  describe('x-items-message', () => {
    it('wraps array with transformOrFail that rewrites element-level messages', () => {
      expect(
        effect({ type: 'array', items: { type: 'string' }, 'x-items-message': 'bad items' }),
      ).toBe(
        'Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(Schema.Array(Schema.String))(input),{message:"bad items"})).pipe(Schema.decodeTo(Schema.Array(Schema.String)))',
      )
    })
  })

  describe('x-implication-message', () => {
    it('takes precedence over x-anyOf-message', () => {
      expect(
        effect({
          anyOf: [{ type: 'string' }, { type: 'number' }],
          'x-anyOf-message': 'any',
          'x-implication-message': 'implication failed',
        }),
      ).toBe('Schema.Union([Schema.String,Schema.Number]).annotate({message:"implication failed"})')
    })
  })

  describe('x-length-message', () => {
    it('falls back for minItems when x-minItems-message absent', () => {
      expect(
        effect({
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          'x-length-message': 'bad length',
        }),
      ).toBe('Schema.Array(Schema.String).check(Schema.isMinLength(1,{message:"bad length"}))')
    })
  })

  describe('paramIn coercion', () => {
    it('query: number → Schema.NumberFromString', () => {
      expect(effect({ type: 'number' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)})))',
      )
    })

    it('path: boolean → Schema.BooleanFromString', () => {
      expect(effect({ type: 'boolean' }, 'Schema', false, { paramIn: 'path' })).toBe(
        'Schema.String.check(Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)).pipe(Schema.decodeTo(Schema.Boolean,SchemaTransformation.transform({decode:(input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input),encode:(output)=>output?"true":"false"})))',
      )
    })

    it('query: date → Schema.DateFromString', () => {
      expect(effect({ type: 'date' }, 'Schema', false, { paramIn: 'query' })).toBe(
        'Schema.DateFromString',
      )
    })

    it('x-coerce: false overrides paramIn (user opt-out wins)', () => {
      expect(
        effect({ type: 'number', 'x-coerce': false }, 'Schema', false, { paramIn: 'query' }),
      ).toBe('Schema.Number')
    })
  })

  describe('x-unevaluatedProperties-message', () => {
    it('refuses unevaluated keys with a filter carrying the message', () => {
      expect(
        effect({
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['a'],
          unevaluatedProperties: false,
          'x-unevaluatedProperties-message': 'no extras',
        }),
      ).toBe(
        'Schema.StructWithRest(Schema.Struct({a:Schema.String}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).every((key)=>["a"].includes(key)),{message:"no extras"}))',
      )
    })
  })

  describe('x-unevaluatedItems-message (prefixItems tuple)', () => {
    it('emits a fixed-length tuple when unevaluatedItems: false (extras rejected by default)', () => {
      expect(
        effect({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: false,
        }),
      ).toBe('Schema.Tuple([Schema.optionalKey(Schema.String),Schema.optionalKey(Schema.Boolean)])')
    })

    it('emits Schema.Tuple with rest when unevaluatedItems is a schema', () => {
      expect(
        effect({
          type: 'array',
          prefixItems: [{ type: 'string' }, { type: 'boolean' }],
          unevaluatedItems: { type: 'integer' },
        }),
      ).toBe(
        'Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String),Schema.optionalKey(Schema.Boolean)]),[Schema.Number.check(Schema.isInt())])',
      )
    })
  })
})

describe('effect not: type arrays / message', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { not: { type: ['string', 'number'] } },
      "Schema.Unknown.check(Schema.makeFilter((input) => (typeof input !== 'string') && (typeof input !== 'number')))",
    ],
    [
      { not: { type: 'number' } },
      "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'number'))",
    ],
    [
      { not: { type: 'array' } },
      'Schema.Unknown.check(Schema.makeFilter((input) => !globalThis.Array.isArray(input)))',
    ],
    [
      { not: { type: 'object' } },
      "Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'object' || input === null || globalThis.Array.isArray(input)))",
    ],
    [
      { not: { type: 'null' } },
      'Schema.Unknown.check(Schema.makeFilter((input) => input !== null))',
    ],
    [
      { not: { $ref: '#/components/schemas/Foo' } },
      'Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(FooSchema)(input)))',
    ],
    [
      { not: { oneOf: [{ type: 'string' }, { type: 'number' }] } },
      'Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(Schema.Union([Schema.String,Schema.Number]))(input)))',
    ],
    [
      { not: { type: 'string' }, 'x-not-message': 'no strings' },
      `Schema.Unknown.check(Schema.makeFilter((input) => typeof input !== 'string',{message:"no strings"}))`,
    ],
    [{ not: { format: 'email' } }, 'Schema.Unknown'],
  ])('effect(%o) → %s', (input, expected) => {
    expect(effect(input)).toBe(expected)
  })
})

describe('effect contains / minContains / maxContains', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' } },
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.some((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item))))',
    ],
    [
      {
        type: 'array',
        items: { type: 'number' },
        contains: { type: 'integer' },
        'x-contains-message': 'need int',
      },
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.some((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)),{message:"need int"}))',
    ],
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' }, minContains: 2 },
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length>=2))',
    ],
    [
      { type: 'array', items: { type: 'number' }, contains: { type: 'integer' }, maxContains: 3 },
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length>=1),Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length<=3))',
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
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length>=1,{message:"few"}),Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length<=2,{message:"many"}))',
    ],
    [
      {
        type: 'array',
        items: { type: 'number' },
        contains: { type: 'integer' },
        minContains: 0,
        maxContains: 2,
      },
      'Schema.Array(Schema.Number).check(Schema.makeFilter((input)=>input.filter((item)=>Schema.is(Schema.Number.check(Schema.isInt()))(item)).length<=2))',
    ],
  ])('effect(%o) → %s', (input, expected) => {
    expect(effect(input)).toBe(expected)
  })

  describe('#100: wire defaults on the decoded side, ipv6, booleans, bigint and time', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'integer', default: 1 },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()).pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))',
      ],
      [
        { type: 'boolean', default: true },
        { paramIn: 'path' },
        'Schema.String.check(Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)).pipe(Schema.decodeTo(Schema.Boolean,SchemaTransformation.transform({decode:(input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input),encode:(output)=>output?"true":"false"}))).pipe(Schema.withDecodingDefaultType(Effect.succeed(true)))',
      ],
      [
        { type: 'array', items: { type: 'integer' }, default: [1, 2] },
        { paramIn: 'query' },
        'Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]),encode:(output)=>output})),Schema.decodeTo(Schema.Array(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt())))).pipe(Schema.withDecodingDefaultType(Effect.succeed([1,2])))',
      ],
      [
        { type: 'string', format: 'ipv6' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/))',
      ],
      [
        { type: 'boolean' },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)).pipe(Schema.decodeTo(Schema.Boolean,SchemaTransformation.transform({decode:(input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input),encode:(output)=>output?"true":"false"})))',
      ],
      [{ type: 'integer', format: 'bigint' }, { paramIn: 'query' }, 'Schema.BigIntFromString'],
      [
        { type: 'string', format: 'time' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?::[0-5]\\d(?:\\.\\d+)?)?(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
    ])('effect(%o, %o) → %s', (schema, options, expected) => {
      expect(effect(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#104: the wire-parameter coercion of #96, and a guarded NumberFromString', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'number' },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)})))',
      ],
      [
        { type: 'integer' },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt())',
      ],
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query' },
        'Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]),encode:(output)=>output})),Schema.decodeTo(Schema.Array(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))))',
      ],
      [
        { type: 'integer', enum: [1, 2] },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).pipe(Schema.decodeTo(Schema.Literals([1,2])))',
      ],
      [
        { type: 'boolean', const: true },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)).pipe(Schema.decodeTo(Schema.Boolean,SchemaTransformation.transform({decode:(input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input),encode:(output)=>output?"true":"false"}))).pipe(Schema.decodeTo(Schema.Literal(true)))',
      ],
      [
        { type: 'integer', nullable: true },
        { paramIn: 'query' },
        "Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input==='null'?null:input),encode:(output)=>output})),Schema.decodeTo(Schema.NullOr(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))))",
      ],
      [
        { minimum: 1 },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isGreaterThanOrEqualTo(1))',
      ],
      [
        { type: 'integer', not: { const: 0 } },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()).check(Schema.makeFilter((input) => input !== 0))',
      ],
      [
        { type: ['number', 'boolean'] },
        { paramIn: 'query' },
        'Schema.Union([Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))),Schema.String.check(Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)).pipe(Schema.decodeTo(Schema.Boolean,SchemaTransformation.transform({decode:(input)=>/^(?:true|1|yes|on|y|enabled)$/i.test(input),encode:(output)=>output?"true":"false"})))])',
      ],
      [
        { type: 'integer', format: 'int64' },
        { paramIn: 'query' },
        'Schema.BigIntFromString.check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n}))',
      ],
      [
        { type: 'integer', format: 'uint64' },
        undefined,
        'Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:0n,maximum:18446744073709551615n}))',
      ],
      [
        { type: 'integer', format: 'int64', enum: [1, 2] },
        undefined,
        'Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).pipe(Schema.decodeTo(Schema.Literals([1n,2n])))',
      ],
      [{ type: 'integer', format: 'int32' }, undefined, 'Schema.Number.check(Schema.isInt32())'],
      [
        { type: 'integer', format: 'uint32' },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isUint32())',
      ],
      [
        { type: 'number', format: 'float32' },
        undefined,
        'Schema.Number.check(Schema.isBetween({minimum:-3.4028234663852886e38,maximum:3.4028234663852886e38}))',
      ],
      [{ type: 'string', format: 'base64' }, undefined, 'Schema.String.check(Schema.isBase64())'],
      [
        { type: 'string', format: 'base64url' },
        undefined,
        'Schema.String.check(Schema.isBase64Url())',
      ],
      [
        { type: 'string', format: 'guid' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/))',
      ],
      [
        { type: 'string', format: 'url' },
        undefined,
        'Schema.String.check(Schema.makeFilter((input)=>globalThis.URL.canParse(input)))',
      ],
      [
        { type: 'string', format: 'httpUrl' },
        undefined,
        'Schema.String.check(Schema.makeFilter((input)=>globalThis.URL.canParse(input)&&/^https?:\\/\\//.test(input)))',
      ],
      [
        { type: 'string', format: 'hostname' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?=.{1,253}\\.?$)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\\.[a-zA-Z0-9](?:[-0-9a-zA-Z]{0,61}[0-9a-zA-Z])?)*\\.?$/))',
      ],
      [
        { type: 'string', format: 'hex' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^[0-9a-fA-F]*$/))',
      ],
      [
        { type: 'string', format: 'e164' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^\\+[1-9]\\d{6,14}$/))',
      ],
      [
        { type: 'string', format: 'emoji' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$/u))',
      ],
      [
        { type: 'string', format: 'nanoid' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9_-]{21}$/))',
      ],
      [
        { type: 'string', format: 'cuid2' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^[0-9a-z]+$/))',
      ],
      [
        { type: 'string', format: 'mac' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?:[0-9A-F]{2}:){5}[0-9A-F]{2}$|^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/))',
      ],
      [
        { type: 'string', format: 'duration' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^P(?:(\\d+W)|(?!.*W)(?=\\d|T\\d)(\\d+Y)?(\\d+M)?(\\d+D)?(T(?=\\d)(\\d+H)?(\\d+M)?(\\d+([.,]\\d+)?S)?)?)$/))',
      ],
      [
        { type: 'string', format: 'cidrv6' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/))',
      ],
      [{ type: 'string', format: 'uuidv4' }, undefined, 'Schema.String.check(Schema.isUUID(4))'],
      [
        { type: 'string', format: 'uuid', 'x-uuidVersion': 'v7' },
        undefined,
        'Schema.String.check(Schema.isUUID())',
      ],
      [{ type: 'string', format: 'binary' }, undefined, 'Schema.instanceOf(globalThis.File)'],
      [{ type: 'string', format: 'trim' }, undefined, 'Schema.Trim'],
      [
        { type: 'string', format: 'toLowerCase' },
        undefined,
        'Schema.String.pipe(Schema.decodeTo(Schema.String,SchemaTransformation.toLowerCase()))',
      ],
      [
        { type: 'string', 'x-trim': true, 'x-normalize': 'NFKC' },
        undefined,
        'Schema.String.pipe(Schema.decodeTo(Schema.String,SchemaTransformation.transform({decode:(input)=>input.trim().normalize("NFKC"),encode:(output)=>output})))',
      ],
      [
        { type: 'string', 'x-normalize': 'NFKC' },
        undefined,
        'Schema.String.pipe(Schema.decodeTo(Schema.String,SchemaTransformation.transform({decode:(input)=>input.normalize("NFKC"),encode:(output)=>output})))',
      ],
      [
        // A `constructor` key in an object literal is checked against Object's own member.
        { type: 'object', properties: Object.fromEntries([['constructor', { type: 'integer' }]]) },
        { paramIn: 'query' },
        'Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(typeof input==="object"&&input!==null&&!globalThis.Array.isArray(input)?globalThis.Object.assign(globalThis.Object.create(null),input):input),encode:(output)=>output})),Schema.decodeTo(Schema.Struct({constructor:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))})))',
      ],
      [
        { type: 'string', format: 'date' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))$/))',
      ],
      [
        { type: 'string', format: 'date-time' },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/))',
      ],
      [
        { type: 'string', format: 'date-time', 'x-isoPrecision': 3 },
        { paramIn: 'query' },
        'Schema.String.check(Schema.isPattern(/^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d\\.\\d{3}(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$/))',
      ],
      [
        { type: 'string', format: 'time', 'x-isoPrecision': -1 },
        undefined,
        'Schema.String.check(Schema.isPattern(/^(?:[01]\\d|2[0-3]):[0-5]\\d(?:Z|[+-](?:[01]\\d|2[0-3]):[0-5]\\d)?$/))',
      ],
      [
        { type: 'string', format: 'uri' },
        undefined,
        'Schema.String.check(Schema.makeFilter((input)=>globalThis.URL.canParse(input)))',
      ],
      [
        { type: 'array', items: { type: 'integer' } },
        { paramIn: 'query', explode: false },
        "Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return input;const text=input;return (text===''?[]:text.split(\",\"))},encode:(output)=>output})),Schema.decodeTo(Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]),encode:(output)=>output})),Schema.decodeTo(Schema.Array(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))))))",
      ],
      [
        { type: 'object', properties: { age: { type: 'integer' } } },
        { paramIn: 'query', style: 'deepObject' },
        "Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>{if(typeof input!=='object'||input===null||globalThis.Array.isArray(input))return input;const out=globalThis.Object.entries(input).reduce<{[k:string]:unknown}>((acc,[key,value])=>{const name=/^[^[\\]]+\\[([^\\]]+)\\]$/u.exec(key)?.[1];return name===undefined?acc:{...acc,[name]:value}},{});return globalThis.Object.keys(out).length>0?out:input},encode:(output)=>output})),Schema.decodeTo(Schema.Struct({age:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))})))",
      ],
      [
        { type: 'object', properties: { id: { type: 'integer' } } },
        { paramIn: 'query', contentType: 'application/json' },
        "((s)=>Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return Effect.succeed(input);try{return Effect.succeed(globalThis.JSON.parse(input))}catch{return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))}},encode:(output)=>Effect.succeed(output)})),Schema.decodeTo(s)) as Schema.Codec<typeof s.Type,typeof s.Encoded,typeof s.DecodingServices,typeof s.EncodingServices>)(Schema.Struct({id:Schema.optionalKey(Schema.Number.check(Schema.isInt()))}))",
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
        `Schema.Struct({filter:((s)=>Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>{if(typeof input!=='string')return Effect.succeed(input);try{return Effect.succeed(globalThis.JSON.parse(input))}catch{return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))}},encode:(output)=>Effect.succeed(output)})),Schema.decodeTo(s)) as Schema.Codec<typeof s.Type,typeof s.Encoded,typeof s.DecodingServices,typeof s.EncodingServices>)(Schema.Struct({id:Schema.optionalKey(Schema.Number.check(Schema.isInt()))})),page:Schema.optionalKey(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()))})`,
      ],
    ])('effect(%o, %o) → %s', (schema, options, expected) => {
      expect(effect(schema, 'Schema', false, options)).toBe(expected)
    })
  })

  describe('#105: minLength / maxLength count code points', () => {
    it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
      [
        { type: 'string', minLength: 2, maxLength: 4 },
        undefined,
        'Schema.String.check(Schema.isMinCodePoints(2),Schema.isMaxCodePoints(4))',
      ],
      [
        { type: 'string', minLength: 1, 'x-minLength-message': 'Name too short' },
        undefined,
        'Schema.String.check(Schema.isMinCodePoints(1,{message:"Name too short"}))',
      ],
    ])('effect(%o, %o) → %s', (schema, options, expected) => {
      expect(effect(schema, 'Schema', false, options)).toBe(expected)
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
        'Schema.Struct({ref_def:CountSchema.pipe(Schema.withDecodingDefault(Effect.succeed(3)))})',
      ],
      [
        { $ref: '#/components/schemas/Count', nullable: true },
        undefined,
        'Schema.NullOr(CountSchema)',
      ],
    ])('effect(%o, %o) → %s', (schema, options, expected) => {
      expect(effect(schema, 'Schema', false, options)).toBe(expected)
    })
  })
})

describe('allOf keyword members', () => {
  it.concurrent.each<[JSONSchema, EmitOptions | undefined, string]>([
    [
      { allOf: [{ type: 'integer' }, { minimum: 5 }] },
      undefined,
      'Schema.Number.check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(5))',
    ],
    [
      { allOf: [{ minimum: 5 }] },
      undefined,
      "Schema.Unknown.check(Schema.makeFilter((input) => (typeof input !== 'number' && typeof input !== 'bigint' || input >= 5)))",
    ],
    [
      { allOf: [{ type: 'integer' }, { minimum: 5 }] },
      { paramIn: 'query' },
      'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(5))',
    ],
  ])('effect(%o, %o) → %s', (schema, options, expected) => {
    expect(effect(schema, 'Schema', false, options)).toBe(expected)
  })
})

describe('a null member and a null enum value are emitted once (#16, #20)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { anyOf: [{ type: 'string' }, { type: 'null' }] },
      'Schema.Union([Schema.String,Schema.Null])',
    ],
    [
      { type: ['string', 'null'], enum: ['a', 'b', null] },
      'Schema.NullOr(Schema.Literals(["a","b"]))',
    ],
  ])('effect(%o) → %s', (input, expected) => {
    expect(effect(input)).toBe(expected)
  })

  describe('unevaluatedProperties with no key evaluated (#60)', () => {
    it('checks there are no keys instead of reading each one', () => {
      expect(
        effect({ allOf: [{ type: 'object' }], unevaluatedProperties: false }, 'Schema', false),
      ).toBe(
        `Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!=='object'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}return true})).pipe(Schema.decodeTo(Schema.Record(Schema.String,Schema.Unknown)))`,
      )
    })
  })
})

describe('effect const of an int64 beyond 1e21', () => {
  it('spells the literal in digits', () => {
    expect(effect({ type: 'integer', format: 'int64', const: 1e21 })).toBe(
      String.raw`Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).pipe(Schema.decodeTo(Schema.Literal(1000000000000000000000n)))`,
    )
  })
})

describe('array default under a draft-04 items list (#253)', () => {
  it('reads the default by the first schema, as the array is emitted', () => {
    expect(
      effect({ type: 'array', items: [{ type: 'integer' }], default: ['4'] }, 'Schema', false),
    ).toBe(
      'Schema.Array(Schema.Number.check(Schema.isInt())).pipe(Schema.withDecodingDefault(Effect.succeed([4])))',
    )
  })
})

describe('#217: an enum of strings and numbers on the wire', () => {
  it('reads each text as its member', () => {
    expect(
      effect({ type: 'string', enum: ['none', 1, 2, 'latest'], default: 1 }, 'Schema', false, {
        paramIn: 'query',
      }),
    ).toBe(
      'Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,Schema.Number,Schema.Boolean]),SchemaTransformation.transform<string | number | boolean, string>({decode:(input)=>input==="1"?1:input==="2"?2:input,encode:(output)=>globalThis.String(output)}))).pipe(Schema.decodeTo(Schema.Literals(["none",1,2,"latest"]))).pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))',
    )
  })
})

describe('#407: a 64-bit enum of strings and numbers on the wire', () => {
  it.each<[JSONSchema, string]>([
    // Each number text reads as the bigint its literal holds.
    [
      { type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2], default: 2 },
      'Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,Schema.Number,Schema.BigInt,Schema.Boolean]),SchemaTransformation.transform<string | number | bigint | boolean, string>({decode:(input)=>input==="-1"?-1n:input==="2"?2n:input,encode:(output)=>globalThis.String(output)}))).pipe(Schema.decodeTo(Schema.Literals(["none",-1n,2n]))).pipe(Schema.withDecodingDefaultType(Effect.succeed(2n)))',
    ],
    [
      { type: ['string', 'integer', 'boolean'], format: 'uint64', enum: ['all', 0, true] },
      'Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,Schema.Number,Schema.BigInt,Schema.Boolean]),SchemaTransformation.transform<string | number | bigint | boolean, string>({decode:(input)=>input==="0"?0n:input==="true"?true:input,encode:(output)=>globalThis.String(output)}))).pipe(Schema.decodeTo(Schema.Literals(["all",0n,true])))',
    ],
    // A fraction has no bigint, so it stays a number, as its literal does.
    [
      { type: ['string', 'number'], format: 'int64', enum: ['none', 1.5, 2] },
      'Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,Schema.Number,Schema.BigInt,Schema.Boolean]),SchemaTransformation.transform<string | number | bigint | boolean, string>({decode:(input)=>input==="1.5"?1.5:input==="2"?2n:input,encode:(output)=>globalThis.String(output)}))).pipe(Schema.decodeTo(Schema.Literals(["none",1.5,2n])))',
    ],
  ])('effect(%o) -> %s', (schema, expected) => {
    expect(effect(schema, 'Schema', false, { paramIn: 'query' })).toBe(expected)
  })
})

describe('#177: additionalProperties beside a combinator', () => {
  it('reports x-additionalProperties-message from the key check', () => {
    expect(
      effect(
        {
          type: 'object',
          allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
          additionalProperties: false,
          'x-additionalProperties-message': 'no extra keys',
        },
        'Schema',
      ),
    ).toBe(
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const k of globalThis.Object.keys(input)){return {path:[k],issue:"no extra keys"}}return true})).pipe(Schema.decodeTo(Schema.Struct({a:Schema.optionalKey(Schema.String)})))',
    )
  })
  it('checks the keys the node leaves on the input, before its struct drops one', () => {
    expect(
      effect(
        {
          type: 'object',
          allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
          additionalProperties: false,
        },
        'Schema',
      ),
    ).toBe(
      `Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!=='object'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}return true})).pipe(Schema.decodeTo(Schema.Struct({a:Schema.optionalKey(Schema.String)})))`,
    )
  })
})

describe('additionalProperties beside a combinator: messages (#309)', () => {
  const base: JSONSchema = {
    type: 'object',
    allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
    properties: { b: { type: 'string' } },
    additionalProperties: { type: 'integer' },
  }

  it('emits x-additionalProperties-message once, on the filter that reports it', () => {
    const out = effect({ ...base, 'x-additionalProperties-message': 'extra' })
    expect(out.match(/issue:"extra"/gu)).toStrictEqual(['issue:"extra"'])
    expect(out).toBe(
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["b"].includes(k))){const result=Schema.decodeUnknownResult(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(v);if(result._tag===\'Failure\')return {path:[k],issue:"extra"}}}return true})).pipe(Schema.decodeTo(Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])))',
    )
  })

  it('falls back to x-error-message for a refused key', () => {
    const out = effect({ ...base, 'x-error-message': 'bad' })
    expect(out).toBe(
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["b"].includes(k))){const result=Schema.decodeUnknownResult(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(v);if(result._tag===\'Failure\')return {path:[k],issue:"bad"}}}return true})).pipe(Schema.decodeTo(Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])))',
    )
  })

  it('reports a refused key at its path, with the issue of the schema it was held to (#333)', () => {
    expect(effect(base)).toBe(
      `Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!=='object'||input===null||globalThis.Array.isArray(input))return true;for(const [k,v] of globalThis.Object.entries(input)){if(!(["b"].includes(k))){const result=Schema.decodeUnknownResult(Schema.toEncoded(Schema.Number.check(Schema.isInt())))(v);if(result._tag==='Failure')return {path:[k],issue:result.failure.issue}}}return true})).pipe(Schema.decodeTo(Schema.StructWithRest(Schema.Struct({...Schema.Struct({b:Schema.optionalKey(Schema.String)}).fields,...Schema.Struct({a:Schema.optionalKey(Schema.String)}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])))`,
    )
  })
})

describe('allOf merge keeps own keys (#353)', () => {
  it('defines each member key instead of assigning it', () => {
    const out = schemaToEffect({
      type: 'object',
      properties: {
        detail: {
          allOf: [
            { $ref: '#/$defs/D' },
            { type: 'object', properties: { id: { type: 'integer', format: 'int64' } } },
          ],
        },
      },
      $defs: { D: { type: 'object', properties: { text: { type: 'string', default: 'x' } } } },
    })
    expect(out)
      .toBe(`import { Effect, Schema, SchemaGetter, SchemaIssue, SchemaTransformation } from "effect"

const DSchema = Schema.Struct({text:Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("x")))})

export const Schema_ = Schema.Struct({detail:Schema.optionalKey((()=>{const M0=DSchema;const M1=Schema.Struct({id:Schema.optionalKey(Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n})))});const isAll=(input:unknown):input is typeof M0.Type&typeof M1.Type=>Schema.is(M0)(input)&&Schema.is(M1)(input);return Schema.Unknown.pipe(Schema.decodeTo(Schema.declare(isAll),{decode:SchemaGetter.transformEffect((input)=>Effect.all([Schema.decodeUnknownEffect(M0)(input),Schema.decodeUnknownEffect(M1)(input)]).pipe(Effect.mapError((error)=>error.issue),Effect.flatMap((values)=>{const merged=values.every((value)=>typeof value==='object'&&value!==null&&!globalThis.Array.isArray(value))?values.reduce((out,value:unknown)=>{const source=value as{readonly [key:PropertyKey]:unknown};for(const k of globalThis.Reflect.ownKeys(source))if(globalThis.Object.prototype.propertyIsEnumerable.call(source,k))globalThis.Object.defineProperty(out,k,{value:source[k],enumerable:true,writable:true,configurable:true});return out},{}):values[0];return isAll(merged)?Effect.succeed(merged):Effect.fail(new SchemaIssue.InvalidValue(undefined,merged))}))),encode:SchemaGetter.passthrough({strict:false})}))})())})

export type Schema_ = typeof Schema_.Type`)
  })
})

describe('a 64-bit digit-string default (#312)', () => {
  const int64: JSONSchema = { type: 'integer', format: 'int64' }

  it('writes digits beside a $ref and through every allOf member (#336 review)', () => {
    expect(
      effect(
        { $ref: '#/components/schemas/Big', default: '9223372036854775807' },
        'Schema',
        false,
        { definitions: { Big: int64 } },
      ),
    ).toBe('BigSchema.pipe(Schema.withDecodingDefault(Effect.succeed(9223372036854775807n)))')
    expect(effect({ allOf: [int64, { minimum: 0 }], default: '9223372036854775807' })).toBe(
      'Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(/^-?\\d+$/))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output}))).check(Schema.isBetweenBigInt({minimum:-9223372036854775808n,maximum:9223372036854775807n}),Schema.isGreaterThanOrEqualToBigInt(0n)).pipe(Schema.withDecodingDefault(Effect.succeed(9223372036854775807n)))',
    )
  })
})

// #427: on the wire, a default lands on the decoded side whenever what the node holds reads
// text, whatever `x-coerce` the node itself carries.
describe('a wire default beside a $ref, a combinator or an array with x-coerce: false', () => {
  const definitions = { Text: { type: 'integer' } } satisfies { [name: string]: JSONSchema }
  const emit = (schema: JSONSchema) =>
    effect(schema, 'Schema', false, { paramIn: 'query', definitions })

  it.each<[JSONSchema, string]>([
    [
      { $ref: '#/$defs/Text', 'x-coerce': false, default: 1 },
      'TextSchema.pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))',
    ],
    [
      { allOf: [{ type: 'integer' }], 'x-coerce': false, default: 1 },
      'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()).pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))',
    ],
    [
      { anyOf: [{ type: 'integer' }, { type: 'null' }], 'x-coerce': false, default: 1 },
      "Schema.Union([Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()),Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input==='null'?null:input),encode:(output)=>output})),Schema.decodeTo(Schema.Null))]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))",
    ],
    [
      { type: 'array', items: { type: 'integer' }, 'x-coerce': false, default: [1, 2] },
      'Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform<unknown,unknown>({decode:(input)=>(input===undefined||globalThis.Array.isArray(input)?input:[input]),encode:(output)=>output})),Schema.decodeTo(Schema.Array(Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt())))).pipe(Schema.withDecodingDefaultType(Effect.succeed([1,2])))',
    ],
    [
      { type: 'integer', default: 1 },
      'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt()).pipe(Schema.withDecodingDefaultType(Effect.succeed(1)))',
    ],
  ])('%o is given as the decoded value', (schema, expected) => {
    expect(emit(schema)).toBe(expected)
  })

  it.each<[JSONSchema, string]>([
    [
      { type: 'integer', 'x-coerce': false, default: 1 },
      'Schema.Number.check(Schema.isInt()).pipe(Schema.withDecodingDefault(Effect.succeed(1)))',
    ],
    [
      { allOf: [{ type: 'integer', 'x-coerce': false }], default: 10 },
      'Schema.Number.check(Schema.isInt()).pipe(Schema.withDecodingDefault(Effect.succeed(10)))',
    ],
  ])('%o is given to a reader that takes the value', (schema, expected) => {
    expect(emit(schema)).toBe(expected)
  })
})

describe('per-keyword messages on an untyped object-key check (#375)', () => {
  it("checks each keyword on its own, under its own message or the node's", () => {
    expect(
      effect({
        minProperties: 1,
        maxProperties: 2,
        'x-minProperties-message': 'need one',
        'x-error-message': 'bad',
      }),
    ).toBe(
      `Schema.Unknown.check(Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=1)))(input),{message:"need one"}),Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length<=2)))(input),{message:"bad"}))`,
    )
  })

  it('stays one check with no per-keyword message', () => {
    expect(effect({ minProperties: 1, maxProperties: 2, 'x-error-message': 'bad' })).toBe(
      `Schema.Unknown.check(Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=1),Schema.makeFilter((input)=>globalThis.Object.keys(input).length<=2)))(input),{message:"bad"}))`,
    )
  })
})

describe('an array keyword with no message of its own reports x-error-message (#358)', () => {
  it('falls back for minItems, maxItems and uniqueItems', () => {
    expect(
      effect({
        type: 'array',
        items: { type: 'string' },
        minItems: 1,
        maxItems: 3,
        uniqueItems: true,
        'x-maxItems-message': 'few',
        'x-error-message': 'bad',
      }),
    ).toBe(
      'Schema.Array(Schema.String).annotate({message:"bad"}).check(Schema.isMinLength(1,{message:"bad"}),Schema.isMaxLength(3,{message:"few"}),Schema.isUnique({message:"bad"}))',
    )
  })
})
