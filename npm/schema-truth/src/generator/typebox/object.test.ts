import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../parser/index.js'
import { object } from './object.js'
import { typebox } from './typebox.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'Type.Object({})'],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'Type.Object({foo:Type.String()})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'Type.Object({foo:Type.String(),bar:Type.Optional(Type.Number())})',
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
        additionalProperties: { type: 'string' },
      },
      'Type.Record(Type.String(),Type.String())',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits options bag entries', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 2,
            maxProperties: 5,
          },
          'Schema',
          false,
        ),
      ).toBe('Type.Object({a:Type.String()},{minProperties:2,maxProperties:5})')
    })

    it('combines with additionalProperties:false', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            additionalProperties: false,
            minProperties: 1,
          },
          'Schema',
          false,
        ),
      ).toBe('Type.Object({a:Type.String()},{additionalProperties:false,minProperties:1})')
    })
  })

  describe('propertyNames', () => {
    it('emits propertyNames as TypeBox sub-schema (pattern)', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { type: 'string', pattern: '^[a-z]+$' },
          },
          'Schema',
          false,
        ),
      ).toBe('Type.Object({a:Type.String()},{propertyNames:Type.String({pattern:"^[a-z]+$"})})')
    })
  })

  describe('patternProperties', () => {
    it('emits patternProperties as TypeBox sub-schema map', () => {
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
      ).toBe('Type.Object({a:Type.String()},{patternProperties:{"^x-":Type.String()}})')
    })

    it('keeps additionalProperties for the keys no pattern matches', () => {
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
        'Type.Object({},{additionalProperties:Type.String(),patternProperties:{"^id_":Type.Number()}})',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits dependentRequired option', () => {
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
        'Type.Object({card:Type.String(),billing:Type.Optional(Type.String())},{dependentRequired:{"card":["billing"]}})',
      )
    })
  })

  describe('x-properties-message', () => {
    it('aggregates into ajv-errors errorMessage.properties', () => {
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
      ).toBe('Type.Object({a:Type.String()},{errorMessage:{properties:"bad props"}})')
    })

    it('coexists with other ajv-errors keyword messages', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            'x-properties-message': 'bad props',
            'x-minProperties-message': 'too few',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'Type.Object({a:Type.String()},{minProperties:1,errorMessage:{minProperties:"too few",properties:"bad props"}})',
      )
    })
  })
})

describe('typebox propertyNames checks the keys (#134)', () => {
  it.each<[JSONSchema['propertyNames'] | boolean, string]>([
    [{ pattern: '^a' }, 'Type.Object({},{propertyNames:Type.String({pattern:"^a"})})'],
    [{ enum: [] }, 'Type.Object({},{propertyNames:Type.Never()})'],
    [
      { enum: ['x', 'y'] },
      'Type.Object({},{propertyNames:Type.Union([Type.Literal("x"),Type.Literal("y")])})',
    ],
    [{ const: 'k' }, 'Type.Object({},{propertyNames:Type.Literal("k")})'],
    [{ minLength: 2 }, 'Type.Object({},{propertyNames:Type.String({minLength:2})})'],
    [false, 'Type.Object({},{propertyNames:Type.Never()})'],
    [true, 'Type.Object({})'],
    [null as unknown as boolean, 'Type.Object({})'],
    [
      { pattern: '^a', allOf: [{ maxLength: 3 }] },
      'Type.Object({},{propertyNames:Type.Intersect([Type.String({pattern:"^a"}),Type.String({maxLength:3})])})',
    ],
    [
      { anyOf: [{ pattern: '^a' }, { pattern: '^b' }] },
      'Type.Object({},{propertyNames:Type.Union([Type.String({pattern:"^a"}),Type.String({pattern:"^b"})])})',
    ],
    [
      { pattern: '^a', not: { const: 'ab' } },
      'Type.Object({},{propertyNames:Type.String({pattern:"^a"})})',
    ],
    [{ enum: ['a', { b: 1 }] }, 'Type.Object({},{propertyNames:Type.Literal("a")})'],
    [{ const: 1 }, 'Type.Object({},{propertyNames:Type.Never()})'],
    [
      { anyOf: [{ pattern: '^a' }, { const: 1 }] },
      'Type.Object({},{propertyNames:Type.Union([Type.String({pattern:"^a"})])})',
    ],
    [
      { anyOf: [{ pattern: '^a' }, false] } as unknown as JSONSchema,
      'Type.Object({},{propertyNames:Type.Union([Type.String({pattern:"^a"})])})',
    ],
    [{ allOf: [{ pattern: '^a' }, { enum: [1] }] }, 'Type.Object({},{propertyNames:Type.Never()})'],
    [{ not: null } as unknown as JSONSchema, 'Type.Object({},{propertyNames:Type.String()})'],
    [{ not: true } as unknown as JSONSchema, 'Type.Object({},{propertyNames:Type.Never()})'],
    [{ allOf: [{ maxLength: 3 }] }, 'Type.Object({},{propertyNames:Type.String({maxLength:3})})'],
    [
      { pattern: '^a', anyOf: [{ maxLength: 3 }, { minLength: 5 }] },
      'Type.Object({},{propertyNames:Type.Intersect([Type.String({pattern:"^a"}),Type.Union([Type.String({maxLength:3}),Type.String({minLength:5})])])})',
    ],
  ])('%o → %s', (propertyNames, expected) => {
    expect(typebox({ type: 'object', propertyNames } as JSONSchema)).toBe(expected)
  })
})

describe('required beside a record (#262)', () => {
  it('holds the required keys in one object, with additionalProperties for the rest', () => {
    expect(
      object(
        { type: 'object', additionalProperties: { type: 'string' }, required: ['a'] },
        'Schema',
        false,
      ),
    ).toBe('Type.Object({a:Type.String()},{additionalProperties:Type.String()})')
  })

  it('keeps the ref, metadata and default on that object', () => {
    const out = object(
      {
        type: 'object',
        additionalProperties: { type: 'string' },
        required: ['a'],
        description: 'labels',
        default: { a: 'x' },
      },
      'Schema',
      false,
      { ref: 'Schema' },
    )
    expect(
      out.startsWith('Type.Object({a:Type.String()},{additionalProperties:Type.String(),'),
    ).toBe(true)
    expect(out).toContain('ref:"Schema"')
    expect(out).toContain('description:"labels"')
    expect(out).toContain('default:{"a":"x"}')
    expect(out).not.toContain('required:')
  })

  it('keeps a record without required keys as it was', () => {
    expect(
      object({ type: 'object', additionalProperties: { type: 'string' } }, 'Schema', false),
    ).toBe('Type.Record(Type.String(),Type.String())')
  })
})
