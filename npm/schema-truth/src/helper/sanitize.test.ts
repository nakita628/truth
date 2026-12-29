import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { sanitizeSchema, typeBesideUnion } from './sanitize.js'

/** A document read from the wild, whose keyword values are of any type. */
function wild(document: unknown): JSONSchema {
  return document as JSONSchema
}

describe('sanitizeSchema', () => {
  it('leaves out a keyword whose value has the wrong type (Revolut)', () => {
    expect(
      sanitizeSchema(
        wild({
          type: 'string',
          minimum: "'created_at' - 21 days",
          maxLength: 'ten',
          minLength: null,
          pattern: 123,
          format: 5,
          readOnly: 'true',
          description: 'kept',
        }),
      ),
    ).toStrictEqual({ type: 'string', description: 'kept' })
  })

  it('keeps a value of the right type as it is', () => {
    const schema: JSONSchema = {
      type: ['integer', 'null'],
      minimum: 0,
      exclusiveMaximum: true,
      multipleOf: 2,
      enum: [0, 2, null, { a: [1] }],
      default: 'any value',
      const: { a: [1] },
    }
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })

  it('leaves out a count that is negative or fractional, and a multipleOf that is not positive', () => {
    expect(
      sanitizeSchema(wild({ type: 'array', minItems: -1, maxItems: 1.5, multipleOf: 0 })),
    ).toStrictEqual({ type: 'array' })
  })

  it('leaves out a discriminator without propertyName, and keeps only the string refs of its mapping', () => {
    expect(
      sanitizeSchema(wild({ discriminator: { mapping: { UK: '#/$defs/UK' } } })),
    ).toStrictEqual({})
    expect(
      sanitizeSchema(
        wild({ discriminator: { propertyName: 'kind', mapping: { a: '#/$defs/A', b: 1 } } }),
      ),
    ).toStrictEqual({ discriminator: { propertyName: 'kind', mapping: { a: '#/$defs/A' } } })
  })

  it('reads `required: true` on a property as no list, and a YAML literal in the list as a name', () => {
    expect(
      sanitizeSchema(
        wild({
          type: 'object',
          required: ['a', null, true],
          properties: { a: { type: 'string', required: true } },
        }),
      ),
    ).toStrictEqual({
      type: 'object',
      required: ['a', 'null', 'true'],
      properties: { a: { type: 'string' } },
    })
  })

  it('cleans every schema position, and keeps a schema map member that is no schema as any value', () => {
    expect(
      sanitizeSchema(
        wild({
          allOf: { type: 'string' },
          anyOf: [{ type: 'string', maxLength: 'x' }, 'nope', true],
          items: null,
          properties: { a: 'string', b: { minimum: '1' } },
          $defs: { D: { enum: 'a' } },
        }),
      ),
    ).toStrictEqual({
      anyOf: [{ type: 'string' }, true],
      properties: { a: {}, b: {} },
      $defs: { D: {} },
    })
  })

  it('reads a 3.0 map of Example Objects as the list of their values', () => {
    expect(
      sanitizeSchema(wild({ examples: { a: { value: 1 }, b: { summary: 's' } } })),
    ).toStrictEqual({ examples: [1] })
  })

  it('does not read a property named like a keyword, data or an extension as a keyword', () => {
    const schema = wild({
      properties: { minimum: { type: 'string' }, type: { type: 'string' } },
      default: { minimum: 'x' },
      'x-ext': { minimum: 'x' },
    })
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })
})

// #289: `$ref` is an applicator (JSON Schema Core 2020-12 §8.2.3.1), read as an `allOf` member.
describe('sanitizeSchema keywords beside a $ref', () => {
  it('reads the assertions beside a $ref as an allOf with it', () => {
    expect(
      sanitizeSchema({
        $ref: '#/$defs/List',
        type: 'array',
        items: { $ref: '#/$defs/A' },
        minItems: 1,
      }),
    ).toStrictEqual({
      allOf: [
        { $ref: '#/$defs/List' },
        { type: 'array', items: { $ref: '#/$defs/A' }, minItems: 1 },
      ],
    })
  })

  it('moves a keyword with its message and keeps what describes or wraps the node', () => {
    expect(
      sanitizeSchema(
        wild({
          $ref: '#/$defs/Code',
          maxLength: 3,
          'x-maxLength-message': 'short',
          'x-minLength-message': 'no keyword to go with',
          'x-error-message': 'invalid',
          description: 'a code',
          nullable: true,
          default: 'abc',
        }),
      ),
    ).toStrictEqual({
      'x-minLength-message': 'no keyword to go with',
      'x-error-message': 'invalid',
      description: 'a code',
      nullable: true,
      default: 'abc',
      allOf: [{ $ref: '#/$defs/Code' }, { maxLength: 3, 'x-maxLength-message': 'short' }],
    })
  })

  it('takes an allOf beside the $ref as one of the keywords', () => {
    expect(
      sanitizeSchema({ $ref: '#/$defs/A', allOf: [{ required: ['x'] }], const: 1 }),
    ).toStrictEqual({
      allOf: [{ $ref: '#/$defs/A' }, { allOf: [{ required: ['x'] }], const: 1 }],
    })
  })

  it('reads it at every schema position', () => {
    expect(
      sanitizeSchema({
        type: 'object',
        properties: { name: { $ref: '#/$defs/A', minLength: 2 } },
        $defs: { A: { type: 'string' } },
      }),
    ).toStrictEqual({
      type: 'object',
      properties: { name: { allOf: [{ $ref: '#/$defs/A' }, { minLength: 2 }] } },
      $defs: { A: { type: 'string' } },
    })
  })

  it.each([
    [{ $ref: '#/$defs/A' }],
    [{ $ref: '#/$defs/A', type: 'object' }],
    [{ $ref: '#/$defs/A', description: 'd', nullable: true, default: null }],
    [{ $ref: '#/$defs/A', $defs: { A: { type: 'string' } }, title: 'Root' }],
  ])('leaves %j as it is', (schema) => {
    expect(sanitizeSchema(wild(schema))).toStrictEqual(schema)
  })
})

// #297: a draft 2019-09 `items` list is what 2020-12 writes as `prefixItems`.
describe('sanitizeSchema items list', () => {
  it('writes the list as prefixItems and additionalItems as items', () => {
    expect(
      sanitizeSchema(
        wild({
          type: 'array',
          items: [{ type: 'string' }, { type: 'integer' }],
          additionalItems: { type: 'boolean' },
        }),
      ),
    ).toStrictEqual({
      type: 'array',
      prefixItems: [{ type: 'string' }, { type: 'integer' }],
      items: { type: 'boolean' },
    })
  })

  it('leaves the rest open without additionalItems, for unevaluatedItems to hold', () => {
    expect(
      sanitizeSchema(wild({ items: [{ type: 'string' }], unevaluatedItems: false })),
    ).toStrictEqual({ prefixItems: [{ type: 'string' }], unevaluatedItems: false })
  })

  it('keeps the place of a member that is not a schema', () => {
    expect(
      sanitizeSchema(wild({ items: [{ type: 'string' }, 'oops', { type: 'integer' }] })),
    ).toStrictEqual({ prefixItems: [{ type: 'string' }, {}, { type: 'integer' }] })
    expect(sanitizeSchema(wild({ prefixItems: [1, { type: 'integer' }] }))).toStrictEqual({
      prefixItems: [{}, { type: 'integer' }],
    })
  })

  it('leaves out additionalItems beside an items schema, where it states nothing', () => {
    expect(
      sanitizeSchema(wild({ items: { type: 'string' }, additionalItems: false })),
    ).toStrictEqual({ items: { type: 'string' } })
  })

  it('leaves an items schema as it is', () => {
    expect(sanitizeSchema({ type: 'array', items: { type: 'string' } })).toStrictEqual({
      type: 'array',
      items: { type: 'string' },
    })
  })
})

// #441, #443: every keyword of a node applies, so what stands beside an `allOf` is a member.
describe('sanitizeSchema keywords beside an allOf', () => {
  it('reads an anyOf beside an allOf as a member of it', () => {
    expect(
      sanitizeSchema({
        anyOf: [{ type: 'integer' }, { type: 'string' }],
        allOf: [{ minimum: 5 }],
        description: 'kept',
      }),
    ).toStrictEqual({
      description: 'kept',
      allOf: [{ anyOf: [{ type: 'integer' }, { type: 'string' }] }, { minimum: 5 }],
    })
  })

  it('takes the discriminator and the message with the oneOf', () => {
    expect(
      sanitizeSchema(
        wild({
          oneOf: [{ $ref: '#/$defs/A' }, { $ref: '#/$defs/B' }],
          discriminator: { propertyName: 'kind' },
          'x-oneOf-message': 'one of them',
          allOf: [{ required: ['kind'] }],
        }),
      ),
    ).toStrictEqual({
      allOf: [
        {
          oneOf: [{ $ref: '#/$defs/A' }, { $ref: '#/$defs/B' }],
          discriminator: { propertyName: 'kind' },
          'x-oneOf-message': 'one of them',
        },
        { required: ['kind'] },
      ],
    })
  })

  it('reads the keywords of a type as a member where no type is named (#740)', () => {
    expect(
      sanitizeSchema({
        minLength: 1,
        'x-minLength-message': 'one or more',
        enum: ['a', 'b'],
        const: 'a',
        description: 'kept',
        allOf: [{ type: 'string' }],
      }),
    ).toStrictEqual({
      description: 'kept',
      allOf: [
        { minLength: 1, 'x-minLength-message': 'one or more' },
        { const: 'a' },
        { enum: ['a', 'b'] },
        { type: 'string' },
      ],
    })
  })

  it.each(['NFC', 'NFD', 'NFKC', 'NFKD'])('keeps x-normalize %s', (form) => {
    const schema = wild({ type: 'string', 'x-normalize': form })
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })

  it.each(['nfkc', 'NFX', '', true])('leaves out x-normalize %j (#750)', (form) => {
    expect(
      sanitizeSchema(wild({ type: 'string', 'x-normalize': form, maxLength: 20 })),
    ).toStrictEqual({ type: 'string', maxLength: 20 })
  })

  it.each(['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'])('keeps x-uuidVersion %s', (version) => {
    const schema = wild({ type: 'string', format: 'uuid', 'x-uuidVersion': version })
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })

  // ArkType reads the version as a part of its string DSL, where `v4 | number` is a union.
  it.each(['v9', 'V4', '4', '', 'v4 | number', 4])(
    'leaves out x-uuidVersion %j (#827)',
    (version) => {
      expect(
        sanitizeSchema(wild({ type: 'string', format: 'uuid', 'x-uuidVersion': version })),
      ).toStrictEqual({ type: 'string', format: 'uuid' })
    },
  )

  it('reads a type and the keywords of its type as a member', () => {
    expect(
      sanitizeSchema({
        type: 'array',
        items: { type: 'integer' },
        default: [1],
        allOf: [{ minItems: 1 }],
      }),
    ).toStrictEqual({
      default: [1],
      allOf: [{ type: 'array', items: { type: 'integer' } }, { minItems: 1 }],
    })
  })

  it.each([
    [{ type: 'object', properties: { a: {} }, allOf: [{ required: ['a'] }] }],
    [{ type: ['string', 'null'], allOf: [{ minLength: 1 }] }],
    [{ description: 'd', nullable: true, allOf: [{ type: 'string' }] }],
  ])('leaves %j as it is', (schema) => {
    expect(sanitizeSchema(wild(schema))).toStrictEqual(schema)
  })

  // #640: what an `unevaluatedItems` holds depends on what the members beside it evaluate.
  it('leaves unevaluatedItems on the node beside a member that may evaluate an element', () => {
    expect(
      sanitizeSchema({
        type: 'array',
        unevaluatedItems: false,
        'x-unevaluatedItems-message': 'no more',
        allOf: [{ items: { type: 'string' } }],
      }),
    ).toStrictEqual({
      unevaluatedItems: false,
      'x-unevaluatedItems-message': 'no more',
      allOf: [{ type: 'array' }, { items: { type: 'string' } }],
    })
  })

  it.each([
    [{ $ref: '#/$defs/Tags' }],
    [{ anyOf: [{ contains: { const: 'a' } }, { maxItems: 0 }] }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    [{ if: { minItems: 1 }, then: { prefixItems: [{ type: 'string' }] } }],
  ])('leaves unevaluatedItems on the node beside %j', (member) => {
    expect(
      sanitizeSchema(wild({ type: 'array', unevaluatedItems: false, allOf: [member] })),
    ).toStrictEqual({ unevaluatedItems: false, allOf: [{ type: 'array' }, member] })
  })

  it('takes unevaluatedItems into the array when no member evaluates an element', () => {
    expect(
      sanitizeSchema({ type: 'array', unevaluatedItems: false, allOf: [{ minItems: 1 }] }),
    ).toStrictEqual({ allOf: [{ type: 'array', unevaluatedItems: false }, { minItems: 1 }] })
  })

  it('reads a oneOf and an anyOf beside an allOf as two members of it (#643)', () => {
    expect(
      sanitizeSchema({
        oneOf: [{ required: ['email'] }, { required: ['phone'] }],
        anyOf: [{ required: ['first'] }, { required: ['last'] }],
        allOf: [{ minProperties: 1 }],
      }),
    ).toStrictEqual({
      allOf: [
        { oneOf: [{ required: ['email'] }, { required: ['phone'] }] },
        { anyOf: [{ required: ['first'] }, { required: ['last'] }] },
        { minProperties: 1 },
      ],
    })
  })

  it("takes the node's x-error-message with every member, and keeps it on the node", () => {
    expect(
      sanitizeSchema(
        wild({
          type: 'string',
          anyOf: [{ maxLength: 1 }, { minLength: 3 }],
          'x-implication-message': 'implied',
          allOf: [{ pattern: '^a' }],
          'x-error-message': 'bad',
        }),
      ),
    ).toStrictEqual({
      'x-error-message': 'bad',
      allOf: [
        { type: 'string', 'x-error-message': 'bad' },
        {
          anyOf: [{ maxLength: 1 }, { minLength: 3 }],
          'x-implication-message': 'implied',
          'x-error-message': 'bad',
        },
        { pattern: '^a' },
      ],
    })
  })

  it('leaves a type beside a union with no allOf to the generators', () => {
    const schema = { type: 'string', anyOf: [{ maxLength: 1 }, { minLength: 3 }] }
    expect(sanitizeSchema(wild(schema))).toStrictEqual(schema)
  })
})

// #622: a type beside a union applies with it, as the two members of an allOf.
describe('typeBesideUnion', () => {
  it('reads an array and an anyOf beside it as the members of an allOf', () => {
    expect(
      typeBesideUnion({
        title: 'Batch',
        type: 'array',
        minItems: 1,
        items: { type: 'object', required: ['sku'] },
        anyOf: [{ maxItems: 1 }, { minItems: 3 }],
      }),
    ).toStrictEqual({
      title: 'Batch',
      allOf: [
        { type: 'array', minItems: 1, items: { type: 'object', required: ['sku'] } },
        { anyOf: [{ maxItems: 1 }, { minItems: 3 }] },
      ],
    })
  })

  it("takes each keyword's message with it, and the node's x-error-message with both", () => {
    expect(
      typeBesideUnion(
        wild({
          type: 'integer',
          minimum: 0,
          'x-minimum-message': 'negative',
          oneOf: [{ multipleOf: 2 }, { multipleOf: 3 }],
          'x-oneOf-message': 'one of them',
          'x-error-message': 'bad',
          default: 4,
        }),
      ),
    ).toStrictEqual({
      'x-error-message': 'bad',
      default: 4,
      allOf: [
        { type: 'integer', minimum: 0, 'x-minimum-message': 'negative', 'x-error-message': 'bad' },
        {
          oneOf: [{ multipleOf: 2 }, { multipleOf: 3 }],
          'x-oneOf-message': 'one of them',
          'x-error-message': 'bad',
        },
      ],
    })
  })

  it('puts the union first when every branch says its own type', () => {
    const union: JSONSchema = { oneOf: [{ type: 'string', enum: ['cover'] }, { type: 'boolean' }] }
    expect(typeBesideUnion({ type: 'string', ...union })).toStrictEqual({
      allOf: [union, { type: 'string' }],
    })
  })

  it('splits a type that adds a message of its own, as the message is then reported', () => {
    expect(
      typeBesideUnion(
        wild({ type: 'string', 'x-type-message': 'text', oneOf: [{ const: 'a' }, { const: 'b' }] }),
      ),
    ).toStrictEqual({
      allOf: [
        { oneOf: [{ const: 'a' }, { const: 'b' }] },
        { type: 'string', 'x-type-message': 'text' },
      ],
    })
  })

  it('splits a type whose branch takes a value the type refuses', () => {
    expect(
      typeBesideUnion({ type: 'integer', oneOf: [{ type: 'number' }, { const: 1 }] }),
    ).toStrictEqual({ allOf: [{ oneOf: [{ type: 'number' }, { const: 1 }] }, { type: 'integer' }] })
    expect(
      typeBesideUnion({ type: 'string', anyOf: [{ type: 'string' }, { type: 'null' }] }),
    ).toStrictEqual({
      allOf: [{ anyOf: [{ type: 'string' }, { type: 'null' }] }, { type: 'string' }],
    })
  })

  it('splits the keywords of a type and the values from a union (#740)', () => {
    const anyOf: readonly JSONSchema[] = [{ type: 'string' }, { type: 'null' }]
    expect(typeBesideUnion({ minLength: 1, anyOf })).toStrictEqual({
      allOf: [{ anyOf }, { minLength: 1 }],
    })
    expect(typeBesideUnion({ type: 'string', enum: ['a'], anyOf })).toStrictEqual({
      allOf: [{ anyOf }, { type: 'string' }, { enum: ['a'] }],
    })
  })

  it('reads a $ref branch as the definition it names, once', () => {
    const oneOf: readonly JSONSchema[] = [{ $ref: '#/$defs/A' }, { $ref: '#/$defs/B' }]
    const schema: JSONSchema = { type: 'string', oneOf }
    const split = { allOf: [{ oneOf }, { type: 'string' }] }
    expect(typeBesideUnion(schema, { A: { type: 'string' }, B: { enum: ['b'] } })).toBeUndefined()
    expect(
      typeBesideUnion(schema, { A: { type: 'string' }, B: { type: 'boolean' } }),
    ).toStrictEqual(split)
    expect(typeBesideUnion(schema)).toStrictEqual(split)
    expect(
      typeBesideUnion(schema, { A: { $ref: '#/$defs/A' }, B: { type: 'string' } }),
    ).toStrictEqual(split)
  })

  it.each([
    [{ type: 'object', properties: { a: {} }, anyOf: [{ required: ['a'] }] }],
    [{ type: ['string', 'null'], anyOf: [{ minLength: 1 }] }],
    [{ type: 'string', minLength: 1 }],
    [{ type: 'string', anyOf: [{ maxLength: 1 }], allOf: [{ minLength: 1 }] }],
    // The type adds nothing: every branch keeps to it already.
    [{ type: 'string', oneOf: [{ const: 'a' }, { enum: ['b', 'c'] }] }],
    [{ type: 'number', anyOf: [{ type: 'integer' }, { const: 1.5 }] }],
    [{ type: 'string', nullable: true, anyOf: [{ type: 'string' }, { type: 'null' }] }],
    [{ type: 'string', 'x-error-message': 'bad', oneOf: [{ const: 'a' }, { const: 'b' }] }],
  ])('leaves %j to be read as it is', (schema) => {
    expect(typeBesideUnion(wild(schema))).toBeUndefined()
  })
})

// #643: a oneOf and an anyOf on one node both apply, each as a member of its own.
describe('typeBesideUnion with a oneOf and an anyOf', () => {
  it('reads the two as members of an allOf, the object keywords left on the node', () => {
    expect(
      typeBesideUnion(
        wild({
          type: 'object',
          properties: { email: { type: 'string' } },
          oneOf: [{ required: ['email'] }, { required: ['phone'] }],
          discriminator: { propertyName: 'kind' },
          'x-oneOf-message': 'one way to reach you',
          anyOf: [{ required: ['first'] }, { required: ['last'] }],
          'x-implication-message': 'a name',
          'x-error-message': 'bad',
        }),
      ),
    ).toStrictEqual({
      type: 'object',
      properties: { email: { type: 'string' } },
      'x-error-message': 'bad',
      allOf: [
        {
          oneOf: [{ required: ['email'] }, { required: ['phone'] }],
          discriminator: { propertyName: 'kind' },
          'x-oneOf-message': 'one way to reach you',
          'x-error-message': 'bad',
        },
        {
          anyOf: [{ required: ['first'] }, { required: ['last'] }],
          'x-implication-message': 'a name',
          'x-error-message': 'bad',
        },
      ],
    })
  })

  it('keeps a type beside them as a third member, even one every branch keeps to', () => {
    expect(
      typeBesideUnion({
        type: 'string',
        oneOf: [
          { type: 'string', minLength: 2 },
          { type: 'string', maxLength: 1 },
        ],
        anyOf: [
          { type: 'string', pattern: '^a' },
          { type: 'string', pattern: '^b' },
        ],
      }),
    ).toStrictEqual({
      allOf: [
        {
          oneOf: [
            { type: 'string', minLength: 2 },
            { type: 'string', maxLength: 1 },
          ],
        },
        {
          anyOf: [
            { type: 'string', pattern: '^a' },
            { type: 'string', pattern: '^b' },
          ],
        },
        { type: 'string' },
      ],
    })
  })
})

// #377: a conditional beside a combinator is one more allOf member.
describe('sanitizeSchema conditional beside a combinator', () => {
  const conditional = Object.fromEntries([
    ['if', { required: ['a'] }],
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    ['then', { required: ['b'] }],
  ])

  it('reads it as a member beside a oneOf, which becomes a member too', () => {
    expect(sanitizeSchema(wild({ oneOf: [{ type: 'object' }], ...conditional }))).toStrictEqual({
      allOf: [{ oneOf: [{ type: 'object' }] }, conditional],
    })
  })

  it('adds it to an allOf already written', () => {
    expect(
      sanitizeSchema(wild({ allOf: [{ type: 'object' }], ...conditional, else: false })),
    ).toStrictEqual({ allOf: [{ type: 'object' }, { ...conditional, else: false }] })
  })

  it('moves its messages with it, and hands it the message of the node', () => {
    const messages = {
      'x-if-message': 'a goes with b',
      'x-then-message': 'b is missing',
      'x-else-message': 'a is missing',
    }
    const node = { 'x-error-message': 'no pair' }
    expect(
      sanitizeSchema(
        wild({ oneOf: [{ type: 'object' }], ...conditional, ...messages, ...node, title: 'Pair' }),
      ),
    ).toStrictEqual({
      title: 'Pair',
      ...node,
      allOf: [
        { oneOf: [{ type: 'object' }], ...node },
        { ...conditional, ...messages, ...node },
      ],
    })
  })

  it.each([
    [{ type: 'object', ...conditional }],
    [{ oneOf: [{ type: 'object' }], if: { required: ['a'] } }],
    [{ oneOf: [{ type: 'object' }], ...conditional, unevaluatedProperties: false }],
  ])('leaves %j as it is', (schema) => {
    expect(sanitizeSchema(wild(schema))).toStrictEqual(schema)
  })
})

describe('sanitizeSchema: a list of types with an array or an object (#760)', () => {
  it.each<[string, JSONSchema, JSONSchema]>([
    [
      'gives each keyword to the types it applies to, and keeps the rest on the node',
      {
        title: 'T',
        type: ['array', 'string', 'null'],
        items: { type: 'string' },
        minLength: 2,
        'x-minLength-message': 'short',
        'x-error-message': 'bad',
        default: 'ab',
        not: { const: 'no' },
      },
      {
        title: 'T',
        'x-error-message': 'bad',
        default: 'ab',
        not: { const: 'no' },
        anyOf: [
          { type: 'array', items: { type: 'string' }, 'x-error-message': 'bad' },
          {
            type: 'string',
            minLength: 2,
            'x-minLength-message': 'short',
            'x-error-message': 'bad',
          },
          { type: 'null', 'x-error-message': 'bad' },
        ],
      },
    ],
    [
      'reads `nullable` as a type, and an integer as a number',
      { type: ['object', 'number', 'integer'], minimum: 1, nullable: true },
      { anyOf: [{ type: 'object' }, { type: 'number', minimum: 1 }, { type: 'null' }] },
    ],
    [
      'holds the list beside a combinator',
      { type: ['array', 'string'], minItems: 1, anyOf: [{ minLength: 2 }] },
      {
        allOf: [
          { anyOf: [{ minLength: 2 }] },
          { anyOf: [{ type: 'array', minItems: 1 }, { type: 'string' }] },
        ],
      },
    ],
    [
      'holds a bare list beside an `allOf`, which says nothing of the types',
      { type: ['array', 'string'], allOf: [{ minLength: 2 }] },
      { allOf: [{ anyOf: [{ type: 'array' }, { type: 'string' }] }, { minLength: 2 }] },
    ],
  ])('%s', (_name, schema, expected) => {
    expect(sanitizeSchema(schema)).toStrictEqual(expected)
  })

  it('leaves the list to a target that writes no union', () => {
    const schema: JSONSchema = {
      type: ['object', 'array'],
      properties: { name: { type: 'string' } },
      required: ['name'],
    }
    expect(sanitizeSchema({ allOf: [schema] }, { hasUnions: false })).toStrictEqual({
      allOf: [schema],
    })
  })

  // The member could not see which elements the schema beside it evaluates.
  it('keeps an `unevaluatedItems` on the node beside a schema that evaluates elements', () => {
    expect(
      sanitizeSchema({
        type: ['array', 'string'],
        minItems: 1,
        unevaluatedItems: false,
        allOf: [{ prefixItems: [{ type: 'number' }] }],
      }),
    ).toStrictEqual({
      unevaluatedItems: false,
      allOf: [
        { anyOf: [{ type: 'array', minItems: 1 }, { type: 'string' }] },
        { prefixItems: [{ type: 'number' }] },
      ],
    })
  })

  it.each<JSONSchema>([
    { type: ['array', 'null'], items: { type: 'string' } },
    { type: ['string', 'number'], minLength: 2 },
    { type: ['array', 'string'], enum: ['a', ['b']] },
    { type: ['object', 'string'], anyOf: [{ type: 'object' }, { const: 'a' }] },
    { type: ['object', 'string'], properties: { a: { type: 'string' } }, anyOf: [{}] },
  ])('leaves %o as it is', (schema) => {
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })
})

describe('sanitizeSchema: an empty message is no message (#358)', () => {
  it('leaves out an empty x-*-message at every schema position', () => {
    expect(
      sanitizeSchema({
        type: 'object',
        'x-error-message': '',
        properties: {
          name: {
            type: 'string',
            minLength: 2,
            'x-minLength-message': '',
            'x-error-message': 'bad',
          },
        },
      }),
    ).toStrictEqual({
      type: 'object',
      properties: { name: { type: 'string', minLength: 2, 'x-error-message': 'bad' } },
    })
  })

  it('keeps an empty string that is not a message', () => {
    expect(sanitizeSchema({ const: '', default: '', 'x-startsWith': '' })).toStrictEqual({
      const: '',
      default: '',
      'x-startsWith': '',
    })
  })
})
