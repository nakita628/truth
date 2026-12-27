import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../../parser/index.js'
import { arktype } from './arktype.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'object' },
      'type({}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'type({foo:"string"})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'type({foo:"string","bar?":"number"})',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
      'type({"[string]":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits .narrow for minProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 2,
          },
          'Schema',
          false,
        ),
      ).toBe('type({a:"string"}).narrow((data) => globalThis.Object.keys(data).length >= 2)')
    })

    it('emits both with x-minimum-message / x-maximum-message via ctx.mustBe', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            maxProperties: 3,
            'x-minProperties-message': 'too few',
            'x-maxProperties-message': 'too many',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data, ctx) => globalThis.Object.keys(data).length >= 1 || ctx.mustBe("too few")).narrow((data, ctx) => globalThis.Object.keys(data).length <= 3 || ctx.mustBe("too many"))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'type({}).narrow((data) => globalThis.Object.keys(data).length===0).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'type({}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'type({}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'type({}).narrow((data) => globalThis.Object.keys(data).length >= 1).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
    ])(
      'checks the keys of an object with no properties or additionalProperties schema (#88): %o → %s',
      (input, expected) => {
        expect(object(input, 'Schema', false)).toBe(expected)
      },
    )

    it('emits pattern-based narrow', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$")))',
      )
    })

    it('emits enum-based narrow', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { enum: ['a', 'b', 'c'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data) => globalThis.Object.keys(data).every((key)=>["a","b","c"].includes(key)))',
      )
    })

    it('uses x-propertyNames-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
            'x-propertyNames-message': 'lowercase only',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data, ctx) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$")) || ctx.mustBe("lowercase only"))',
      )
    })
  })

  describe('patternProperties', () => {
    it('emits per-pattern narrow with .allows()', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            patternProperties: { '^x-': { type: 'string' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^x-")).test(key) || type("string").allows(value)))(undefined))',
      )
    })

    it('combines with record (additionalProperties: schema)', () => {
      expect(
        object(
          {
            type: 'object',
            additionalProperties: { type: 'string' },
            patternProperties: { '^id_': { type: 'number' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^id_")).test(key) || type("number").allows(value)))(undefined)).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => ($re0??=new globalThis.RegExp("^id_")).test(key) || type("string").allows(value)))(undefined)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits narrow per key', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              card: { type: 'string' },
              billing: { type: 'string' },
            },
            required: ['card'],
            dependentRequired: { card: ['billing'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({card:"string","billing?":"string"}).narrow((data) => !globalThis.Object.hasOwn(data,"card") || (globalThis.Object.hasOwn(data,"billing")))',
      )
    })

    it('combines multiple dependent keys with x-dependentRequired-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'string' },
              c: { type: 'string' },
            },
            dependentRequired: { a: ['b', 'c'] },
            'x-dependentRequired-message': 'a needs b and c',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({"a?":"string","b?":"string","c?":"string"}).narrow((data, ctx) => !globalThis.Object.hasOwn(data,"a") || (globalThis.Object.hasOwn(data,"b") && globalThis.Object.hasOwn(data,"c")) || ctx.mustBe("a needs b and c")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      )
    })
  })

  describe('x-properties-message', () => {
    it('attaches .describe to the object type', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': 'bad props',
          },
          'Schema',
          false,
        ),
      ).toBe('type({a:"string"}).describe("bad props")')
    })

    it('composes with narrows from minProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            'x-properties-message': 'bad props',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'type({a:"string"}).narrow((data) => globalThis.Object.keys(data).length >= 1).describe("bad props")',
      )
    })
  })
})

describe('object dependent / unevaluated / conditional keywords', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      {
        type: 'object',
        properties: { a: { type: 'string' }, b: { type: 'string' } },
        dependentRequired: { a: ['b'] },
      },
      `type({"a?":"string","b?":"string"}).narrow((data) => !globalThis.Object.hasOwn(data,"a") || (globalThis.Object.hasOwn(data,"b"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' }, b: { type: 'string' } },
        dependentRequired: { a: ['b'] },
        'x-dependentRequired-message': 'need b',
      },
      `type({"a?":"string","b?":"string"}).narrow((data, ctx) => !globalThis.Object.hasOwn(data,"a") || (globalThis.Object.hasOwn(data,"b")) || ctx.mustBe("need b")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        dependentSchemas: { a: { properties: { b: { type: 'number' } }, required: ['b'] } },
      },
      `type({"a?":"string"}).narrow((data) => !globalThis.Object.hasOwn(data,"a") || type({b:"number"}).allows(data)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        additionalProperties: false,
        'x-additionalProperties-message': 'no extras',
      },
      'type({"a?":"string"}).and(type("object").narrow((data, ctx) => globalThis.Object.keys(data).every((key) => ["a"].includes(key)) || ctx.mustBe("no extras"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { a: { type: 'string' } }, additionalProperties: false },
      'type({"a?":"string","+":"reject"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { a: { type: 'string' } }, unevaluatedProperties: false },
      'type({"a?":"string"}).narrow((data) => globalThis.Object.keys(data).every((key) => ["a"].includes(key))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        unevaluatedProperties: { type: 'string' },
      },
      'type({"a?":"string"}).narrow((data) => globalThis.Object.entries(data).every(([key, value]) => ["a"].includes(key) || type("string").allows(value))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { a: { type: 'string' } }, unevaluatedProperties: true },
      'type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        if: { properties: { a: { const: 'x' } } },
        // eslint-disable-next-line unicorn/no-thenable -- JSON Schema `then` keyword, not a Promise thenable
        then: { required: ['a'] },
      },
      `type({"a?":"string"}).narrow((data) => !type({"a?":"'x'"}).allows(data) || type("unknown").narrow((data) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({a:"unknown"}).allows(data)).allows(data)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        if: { properties: { a: { const: 'x' } } },
        else: { required: ['a'] },
      },
      `type({"a?":"string"}).narrow((data) => type({"a?":"'x'"}).allows(data) || type("unknown").narrow((data) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({a:"unknown"}).allows(data)).allows(data)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        if: { properties: { a: { const: 'x' } } },
        // eslint-disable-next-line unicorn/no-thenable -- JSON Schema `then` keyword, not a Promise thenable
        then: { required: ['a'] },
        else: { properties: { a: { type: 'string' } } },
        'x-if-message': 'iff',
      },
      `type({"a?":"string"}).narrow((data, ctx) => !type({"a?":"'x'"}).allows(data) || type("unknown").narrow((data) => typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || type({a:"unknown"}).allows(data)).allows(data) || ctx.mustBe("iff")).narrow((data, ctx) => type({"a?":"'x'"}).allows(data) || type({"a?":"string"}).allows(data) || ctx.mustBe("iff")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))`,
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        if: { properties: { a: { const: 'x' } } },
      },
      'type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        propertyNames: { pattern: '^[a-z]+$' },
      },
      'type({"a?":"string"}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        propertyNames: { enum: ['a', 'b'] },
      },
      'type({"a?":"string"}).narrow((data) => globalThis.Object.keys(data).every((key)=>["a","b"].includes(key))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        properties: { a: { type: 'string' } },
        patternProperties: { '^x-': { type: 'number' } },
      },
      'type({"a?":"string"}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^x-")).test(key) || type("number").allows(value)))(undefined)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
        propertyNames: { pattern: '^x' },
      },
      'type({"[string]":"string"}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^x"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  it('wraps with .describe for x-properties-message', () => {
    expect(
      object(
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['a'],
          'x-properties-message': 'P',
        },
        'Schema',
        false,
      ),
    ).toBe('type({a:"string"}).describe("P")')
  })

  it('describes a bare literal with an "@" tuple for x-properties-message inside a scope', () => {
    expect(
      object(
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['a'],
          'x-properties-message': 'P',
        },
        'Schema',
        true,
      ),
    ).toBe('[{a:"string"},"@","P"]')
  })

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'type({}).narrow((data) => globalThis.Object.values(data).every((value) => type("string").allows(value))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        {
          type: 'object',
          properties: {},
          additionalProperties: false,
          'x-additionalProperties-message': 'm',
        },
        'type({}).and(type("object").narrow((data, ctx) => globalThis.Object.keys(data).length === 0 || ctx.mustBe("m"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
      [
        { type: 'object', properties: {}, unevaluatedProperties: false },
        'type({}).narrow((data) => globalThis.Object.keys(data).length === 0).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })
})

describe('an open object keeps its undeclared keys for a check that reads them (#131)', () => {
  it('keeps the undeclared keys of an open object, as the other targets do (#170)', () => {
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        additionalProperties: true,
      }),
    ).toBe(
      'type({"a?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
    expect(
      arktype({
        type: 'object',
        properties: { a: { type: 'string' } },
        additionalProperties: true,
        minProperties: 2,
      }),
    ).toBe(
      'type({"a?":"string"}).narrow((data) => globalThis.Object.keys(data).length >= 2).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })

  it('reads minProperties on an object with no properties', () => {
    expect(arktype({ type: 'object', minProperties: 2 })).toBe(
      'type({}).narrow((data) => globalThis.Object.keys(data).length >= 2).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    )
  })
})

describe('required key named like an Object.prototype member (#140)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'object', required: ['toString'] },
      'type({toString:"unknown"}).narrow((data) => globalThis.Object.hasOwn(data,"toString")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { constructor: {} }, required: ['constructor'] },
      'type({constructor:"unknown"}).narrow((data) => globalThis.Object.hasOwn(data,"constructor")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
      'type({a:"string"})',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })
})

describe('optional key named like an Object.prototype member (#182)', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      // Parsed, as a literal `toString` key does not meet `Object.prototype.toString`'s type.
      JSON.parse('{"type":"object","properties":{"toString":{"type":"string"}}}'),
      'type({"toString?":"unknown"}).narrow((data, ctx) => !globalThis.Object.hasOwn(data,"toString") || type("string").allows(data["toString"]) || ctx.reject({relativePath:["toString"],expected:type("string").description,actual:""})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      JSON.parse(
        '{"type":"object","properties":{"valueOf":{"type":"number"}},"required":["valueOf"]}',
      ),
      'type({valueOf:"number"}).narrow((data) => globalThis.Object.hasOwn(data,"valueOf")).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
    [
      JSON.parse(
        '{"type":"object","properties":{"toString":{"type":"string"}},"x-error-message":"bad"}',
      ),
      'type({"toString?":"unknown"}).narrow((data, ctx) => !globalThis.Object.hasOwn(data,"toString") || type("string").allows(data["toString"]) || ctx.reject({relativePath:["toString"],expected:"bad",actual:""})).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("bad"))).describe("bad")',
    ],
    [
      { type: 'object', properties: { name: { type: 'string' } } },
      'type({"name?":"string"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })
})

describe('the array and function guard (#168)', () => {
  const guarded = (schema: JSONSchema) =>
    object(schema, 'Schema', false).includes('globalThis.Array.isArray')
  it.concurrent.each<[JSONSchema, boolean]>([
    [{ type: 'object', properties: { a: { type: 'string' } } }, true],
    [{ type: 'object', properties: { a: { type: 'string' } }, required: ['a'] }, false],
    // Arrays own `length` and indexes, functions own `length`, `name` and `prototype`.
    [{ type: 'object', properties: { length: { type: 'number' } }, required: ['length'] }, true],
    [{ type: 'object', properties: { name: { type: 'string' } }, required: ['name'] }, true],
    [{ type: 'object', required: ['0'] }, true],
    // ArkType reads an inherited member as present too.
    [{ type: 'object', required: ['map'] }, true],
    [{ type: ['object', 'array'], properties: { a: { type: 'string' } } }, false],
    // An untyped node holds every non-object, arrays included.
    [{ properties: { a: { type: 'string' } } }, false],
    [{ additionalProperties: { type: 'string' } }, false],
  ])('%o → %s', (schema, expected) => {
    expect(guarded(schema)).toBe(expected)
  })

  it('is its own intersection member, inside an x-properties-message description', () => {
    const out = object(
      { type: 'object', propertyNames: { pattern: '^a' }, 'x-properties-message': 'bad' },
      'Schema',
      false,
    )
    expect(out).toBe(
      'type({}).narrow((data) => ((re)=>globalThis.Object.keys(data).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("bad")',
    )
    expect(out.endsWith('.describe("bad")')).toBe(true)
  })
})
