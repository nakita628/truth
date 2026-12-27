import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { coerceDefault, definitionOf } from './default.js'

describe('coerceDefault', () => {
  it('reads an array default by the first schema of a draft-04 items list (#253)', () => {
    expect(coerceDefault({ type: 'array', items: [{ type: 'integer' }] }, ['4'])).toStrictEqual({
      keep: true,
      value: [4],
    })
    expect(
      coerceDefault({ type: 'array', items: [{ type: 'integer' }, { type: 'string' }] }, [1, 'x']),
    ).toStrictEqual({ keep: false, value: [1, 'x'] })
    expect(
      coerceDefault(
        // Parsed, as a boolean list entry is outside the declared type, but not parsed JSON.
        JSON.parse('{"type":"array","items":[false]}'),
        ['a'],
      ),
    ).toStrictEqual({
      keep: true,
      value: ['a'],
    })
    expect(coerceDefault({ type: 'array', items: [] }, ['a'])).toStrictEqual({
      keep: true,
      value: ['a'],
    })
  })

  it('drops a composite default on a scalar schema', () => {
    expect(coerceDefault({ type: 'string' }, [])).toStrictEqual({ keep: false, value: [] })
    expect(coerceDefault({ type: 'integer' }, {})).toStrictEqual({ keep: false, value: {} })
  })

  it('keeps a composite default when the schema allows it', () => {
    expect(coerceDefault({ type: 'array' }, [])).toStrictEqual({ keep: true, value: [] })
    expect(coerceDefault({ type: 'object' }, {})).toStrictEqual({ keep: true, value: {} })
    expect(coerceDefault({}, [])).toStrictEqual({ keep: true, value: [] })
  })

  it('drops a scalar default on a composite-only schema', () => {
    expect(coerceDefault({ type: 'array' }, 'eval')).toStrictEqual({
      keep: false,
      value: 'eval',
    })
    expect(coerceDefault({ type: 'object' }, 'x')).toStrictEqual({ keep: false, value: 'x' })
    expect(coerceDefault({ type: ['array', 'null'] }, 'eval')).toStrictEqual({
      keep: false,
      value: 'eval',
    })
  })

  it('keeps a scalar default when any scalar type is allowed or type is absent', () => {
    expect(coerceDefault({ type: ['array', 'string'] }, 'eval')).toStrictEqual({
      keep: true,
      value: 'eval',
    })
    expect(coerceDefault({}, 'eval')).toStrictEqual({ keep: true, value: 'eval' })
    expect(coerceDefault({ type: ['string', 'null'] }, null)).toStrictEqual({
      keep: true,
      value: null,
    })
  })

  it('drops a null default unless the schema is nullable', () => {
    expect(coerceDefault({ type: 'string' }, null)).toStrictEqual({ keep: false, value: null })
    expect(coerceDefault({ type: 'string', nullable: true }, null)).toStrictEqual({
      keep: true,
      value: null,
    })
  })

  it('coerces stringified booleans for boolean schemas', () => {
    expect(coerceDefault({ type: 'boolean' }, 'true')).toStrictEqual({ keep: true, value: true })
  })

  it('drops object keys the schema does not declare', () => {
    expect(
      coerceDefault(
        { type: 'object', properties: { fetch_connection_secrets: { type: 'boolean' } } },
        { fetch_user_data: false, fetch_connection_secrets: false },
      ),
    ).toStrictEqual({ keep: true, value: { fetch_connection_secrets: false } })
  })

  it('reads text that spells a value of the type as that value (#394)', () => {
    expect(coerceDefault({ type: 'number' }, '7')).toStrictEqual({ keep: true, value: 7 })
    expect(coerceDefault({ type: 'integer' }, '1.5')).toStrictEqual({
      keep: false,
      value: '1.5',
    })
    expect(coerceDefault({ type: 'string' }, 1)).toStrictEqual({ keep: true, value: '1' })
  })

  it('drops a scalar default that is not a value of the type (#403)', () => {
    expect(coerceDefault({ type: 'integer', nullable: true }, 'null')).toStrictEqual({
      keep: false,
      value: 'null',
    })
  })

  it('keeps only what an enum or const lists', () => {
    expect(coerceDefault({ type: 'string', enum: ['a', 'b'] }, "'a'")).toStrictEqual({
      keep: false,
      value: "'a'",
    })
    expect(coerceDefault({ enum: ['a', 'b'] }, 'b')).toStrictEqual({ keep: true, value: 'b' })
    expect(coerceDefault({ const: 1 }, 2)).toStrictEqual({ keep: false, value: 2 })
  })

  it('reads a $ref or an allOf member as the definition it names (#394)', () => {
    const definitions = {
      Precision: { type: 'number' },
      Mode: { type: 'string', enum: ['coerce', 'strict'] },
    }
    expect(
      coerceDefault({ allOf: [{ $ref: '#/$defs/Precision' }] }, '7', definitions),
    ).toStrictEqual({ keep: true, value: 7 })
    expect(
      coerceDefault({ allOf: [{ $ref: '#/$defs/Mode' }] }, "'strict'", definitions),
    ).toStrictEqual({ keep: false, value: "'strict'" })
    expect(coerceDefault({ $ref: '#/$defs/Mode' }, 'strict', definitions)).toStrictEqual({
      keep: true,
      value: 'strict',
    })
    expect(coerceDefault({ $ref: '#/$defs/Unknown' }, 'x', definitions)).toStrictEqual({
      keep: true,
      value: 'x',
    })
  })

  it('reads a default through a type beside a union, then through the union (#622)', () => {
    const cover = {
      type: 'string',
      oneOf: [{ type: 'string', enum: ['cover'] }, { type: 'boolean' }],
    }
    expect(coerceDefault(cover, false)).toStrictEqual({ keep: false, value: false })
    expect(coerceDefault(cover, 'cover')).toStrictEqual({ keep: true, value: 'cover' })
    expect(
      coerceDefault({ type: 'integer', anyOf: [{ const: 1 }, { const: 2 }] }, '2'),
    ).toStrictEqual({ keep: true, value: 2 })
    expect(
      coerceDefault({ type: 'integer', nullable: true, anyOf: [{ const: 1 }, { const: 2 }] }, null),
    ).toStrictEqual({ keep: true, value: null })
  })

  it('drops a default the allOf members read to different values', () => {
    // `false` is read as the text `'false'` by the first member, and as `false` again by
    // the boolean branch: no value is kept by both.
    expect(
      coerceDefault(
        {
          allOf: [
            { type: 'string' },
            { oneOf: [{ type: 'string', enum: ['cover'] }, { type: 'boolean' }] },
          ],
        },
        false,
      ),
    ).toStrictEqual({ keep: false, value: false })
  })

  it('checks array items and required object keys', () => {
    expect(
      coerceDefault({ type: 'array', items: { type: 'boolean' } }, ['true', false]),
    ).toStrictEqual({ keep: true, value: [true, false] })
    expect(coerceDefault({ type: 'array', items: { type: 'boolean' } }, ['x'])).toStrictEqual({
      keep: false,
      value: ['x'],
    })
    expect(
      coerceDefault({ type: 'object', properties: { a: { type: 'string' } }, required: ['a'] }, {}),
    ).toStrictEqual({ keep: false, value: {} })
  })

  it('keeps undeclared keys when additional properties are allowed', () => {
    expect(
      coerceDefault(
        {
          type: 'object',
          additionalProperties: true,
          properties: { a: { type: 'boolean' } },
        },
        { a: true, extra: 1 },
      ),
    ).toStrictEqual({ keep: true, value: { a: true, extra: 1 } })
  })
})

/** Whether `value` is an object holding `__proto__` as an own key. */
function isRecordWithOwnProto(value: unknown) {
  return typeof value === 'object' && value !== null && Object.hasOwn(value, '__proto__')
}

describe('__proto__ keys (#161)', () => {
  it('keeps a declared __proto__ key when conforming an object default', () => {
    const value = JSON.parse('{"__proto__":{"a":"x"}}')
    // Parsed, so `__proto__` is an own key of the property map too.
    const schema = JSON.parse(
      '{"type":"object","properties":{"__proto__":{"type":"object"}},"additionalProperties":false}',
    )
    const result = coerceDefault(schema, value)
    expect(result.keep && isRecordWithOwnProto(result.value)).toBe(true)
  })
})

describe('coerceDefault at every depth (#166)', () => {
  it.each<[string, Parameters<typeof coerceDefault>[0], unknown, unknown]>([
    [
      'reads the declared keys of a loose object and keeps the others',
      { type: 'object', properties: { n: { type: 'string' } }, additionalProperties: true },
      { n: 5, extra: 'x' },
      { n: '5', extra: 'x' },
    ],
    [
      'reads a record value by additionalProperties',
      { type: 'object', additionalProperties: { type: 'integer' } },
      { a: '1' },
      { a: 1 },
    ],
    [
      'reads a key by the pattern it matches and keeps the others',
      { type: 'object', properties: {}, patternProperties: { '^n': { type: 'integer' } } },
      { n1: '2', other: 'x' },
      { n1: 2, other: 'x' },
    ],
    [
      'reads a tuple by its positions',
      { type: 'array', prefixItems: [{ type: 'integer' }, { type: 'string' }] },
      ['3', 4],
      [3, '4'],
    ],
    [
      'reads the items after a tuple by an unevaluatedItems schema',
      { type: 'array', prefixItems: [{ type: 'integer' }], unevaluatedItems: { type: 'string' } },
      ['3', 4],
      [3, '4'],
    ],
    [
      'reads a key by a pattern that compiles only without the u flag',
      { type: 'object', patternProperties: { '^x\\-': { type: 'integer' } } },
      { 'x-a': '1' },
      { 'x-a': 1 },
    ],
    [
      'keeps the keys of an object unevaluatedProperties closes beside an allOf',
      {
        type: 'object',
        allOf: [{ properties: { id: { type: 'integer' } }, required: ['id'] }],
        unevaluatedProperties: false,
      },
      { id: 1 },
      { id: 1 },
    ],
    [
      'keeps an unchanged loose object as the value itself',
      { type: 'object', properties: { v: { type: 'string' } }, additionalProperties: true },
      { v: 'a', w: 1 },
      { v: 'a', w: 1 },
    ],
    [
      'drops an undeclared key an object closes with additionalProperties: false, and a key a false pattern forbids',
      {
        type: 'object',
        properties: { id: { type: 'string' } },
        patternProperties: { '^n': { type: 'integer' }, '^x': false },
        additionalProperties: false,
      },
      { id: 'a', other: 'x', x1: 1 },
      { id: 'a' },
    ],
  ])('%s', (_, schema, value, expected) => {
    expect(coerceDefault(schema, value)).toStrictEqual({ keep: true, value: expected })
  })

  it.each<[string, Parameters<typeof coerceDefault>[0], unknown]>([
    [
      'drops a default whose record value is not one',
      { type: 'object', additionalProperties: { type: 'integer' } },
      { a: 'x' },
    ],
    [
      'drops the items after a tuple an items schema beside it would take',
      { type: 'array', prefixItems: [{ type: 'integer' }], items: { type: 'string' } },
      [3, 'x'],
    ],
    [
      'drops a key two patterns read differently',
      { type: 'object', patternProperties: { '^n': { type: 'integer' }, '.': { type: 'string' } } },
      { n1: '2' },
    ],
    [
      'drops a default whose required key a false pattern forbids',
      { type: 'object', properties: {}, patternProperties: { '^x': false }, required: ['x1'] },
      { x1: 1 },
    ],
    [
      'drops a tuple shorter than its prefix',
      { type: 'array', prefixItems: [{ type: 'integer' }, { type: 'string' }] },
      [3],
    ],
    [
      'drops a tuple longer than its prefix without an items schema',
      { type: 'array', prefixItems: [{ type: 'integer' }] },
      [3, 4],
    ],
    [
      'drops a tuple with an item at a false position',
      { type: 'array', prefixItems: [{ type: 'integer' }, false] },
      [1, 2],
    ],
    [
      'drops a tuple longer than items: false allows',
      { type: 'array', prefixItems: [{ type: 'integer' }], items: false },
      [1, 2],
    ],
    [
      'drops a loose object missing a required key',
      {
        type: 'object',
        properties: { n: { type: 'string' } },
        required: ['n'],
        additionalProperties: true,
      },
      { extra: 1 },
    ],
  ])('%s', (_, schema, value) => {
    expect(coerceDefault(schema, value).keep).toBe(false)
  })
})

describe('a 64-bit digit-string default (#312)', () => {
  it('keeps the digits of an int64, uint64 or bigint past 2^53, with that format', () => {
    expect(
      coerceDefault({ type: 'integer', format: 'int64' }, '9223372036854775807'),
    ).toStrictEqual({ keep: true, value: '9223372036854775807', digits: 'int64' })
    expect(
      coerceDefault({ type: 'integer', format: 'uint64' }, '18446744073709551615'),
    ).toStrictEqual({ keep: true, value: '18446744073709551615', digits: 'uint64' })
    expect(
      coerceDefault({ type: 'integer', format: 'bigint' }, '123456789012345678901'),
    ).toStrictEqual({ keep: true, value: '123456789012345678901', digits: 'bigint' })
  })

  it('drops digits outside the format range', () => {
    expect(coerceDefault({ type: 'integer', format: 'int64' }, '9223372036854775808').keep).toBe(
      false,
    )
    expect(coerceDefault({ type: 'integer', format: 'uint64' }, '-9007199254740993').keep).toBe(
      false,
    )
  })

  it('reads a safe integer as a number, as before', () => {
    expect(coerceDefault({ type: 'integer', format: 'int64' }, '7')).toStrictEqual({
      keep: true,
      value: 7,
    })
  })

  const int64: JSONSchema = { type: 'integer', format: 'int64' }
  const kept = { keep: true, value: '9223372036854775807', digits: 'int64' }

  it('keeps the mark through an allOf member that keeps the digits (#336 review)', () => {
    const minimum: JSONSchema = { minimum: 0 }
    for (const allOf of [
      [int64, minimum],
      [minimum, int64],
    ]) {
      expect(coerceDefault({ allOf }, '9223372036854775807')).toStrictEqual(kept)
    }
  })

  it('keeps the digits beside an allOf member that reads their number (#336 review)', () => {
    const natural: JSONSchema = { type: 'integer', minimum: 0 }
    for (const allOf of [
      [int64, natural],
      [natural, int64],
    ]) {
      expect(coerceDefault({ allOf }, '9223372036854775807')).toStrictEqual(kept)
    }
  })

  it('reads a union through the member that keeps the digits, not one that rounds them (#336 review)', () => {
    const int32: JSONSchema = { type: 'integer', format: 'int32' }
    for (const anyOf of [
      [int64, int32],
      [int32, int64],
    ]) {
      expect(coerceDefault({ anyOf }, '9223372036854775807')).toStrictEqual(kept)
    }
    // A member that keeps the text as written still comes first.
    expect(
      coerceDefault({ anyOf: [int64, { type: 'string' }] }, '9223372036854775807'),
    ).toStrictEqual({ keep: true, value: '9223372036854775807' })
    // The format is the one of the member whose range holds the digits.
    expect(
      coerceDefault(
        { oneOf: [int64, { type: 'integer', format: 'uint64' }] },
        '18446744073709551615',
      ),
    ).toStrictEqual({ keep: true, value: '18446744073709551615', digits: 'uint64' })
  })

  it('reads digits beside a number type as a number, in either order (#336 review)', () => {
    for (const type of [
      ['integer', 'number'],
      ['number', 'integer'],
    ]) {
      expect(coerceDefault({ type, format: 'int64' }, '9223372036854775807')).toStrictEqual({
        keep: true,
        value: Number('9223372036854775807'),
      })
    }
  })
})

// #336 review: digits an `allOf` member reads as text or a number have no bigint to write.
describe('coerceDefault digits in an allOf that reads them otherwise', () => {
  const digits = '9223372036854775807'
  const int64 = { type: 'integer', format: 'int64' } as const

  it.each([[{ type: 'number' } as const], [{ type: 'string' } as const]])(
    'drops the default beside %j',
    (member) => {
      expect(coerceDefault({ allOf: [int64, member] }, digits).keep).toBe(false)
      expect(coerceDefault({ allOf: [member, int64] }, digits).keep).toBe(false)
    },
  )

  it('keeps the digits beside a plain integer or a member with no type', () => {
    const kept = { keep: true, value: digits, digits: 'int64' }
    expect(coerceDefault({ allOf: [int64, { type: 'integer' }] }, digits)).toStrictEqual(kept)
    expect(coerceDefault({ allOf: [int64, {}] }, digits)).toStrictEqual(kept)
  })
})

// #403: other spellings of a 64-bit default keep their digits, and its range is checked
// however the value is written.
describe('coerceDefault 64-bit spellings', () => {
  const int64 = { type: 'integer', format: 'int64' } as const
  const uint64 = { type: 'integer', format: 'uint64' } as const

  it.each([
    [' 9223372036854775807'],
    ['+9223372036854775807'],
    ['9223372036854775807.0'],
    ['\t9223372036854775807\n'],
  ])('keeps the digits of %j', (value) => {
    expect(coerceDefault(int64, value)).toStrictEqual({
      keep: true,
      value: '9223372036854775807',
      digits: 'int64',
    })
  })

  it.each([
    [int64, ' 9223372036854775808'],
    [int64, 1e19],
    [int64, -1e19],
    [uint64, '-1'],
    [uint64, -1],
    [uint64, '+18446744073709551616'],
  ])('drops %j with %j, outside its range', (schema, value) => {
    expect(coerceDefault(schema, value).keep).toBe(false)
  })

  it('reads a safe integer as the number it is', () => {
    expect(coerceDefault(int64, ' +7 ')).toStrictEqual({ keep: true, value: 7 })
    expect(coerceDefault(uint64, 0)).toStrictEqual({ keep: true, value: 0 })
    expect(coerceDefault({ type: 'integer', format: 'bigint' }, -1e21)).toStrictEqual({
      keep: true,
      value: -1e21,
    })
  })

  it('keeps padded digits through an allOf', () => {
    expect(
      coerceDefault({ allOf: [int64, { type: 'integer' }] }, ' 9223372036854775807'),
    ).toStrictEqual({ keep: true, value: '9223372036854775807', digits: 'int64' })
  })

  it('does not read text that is no integer', () => {
    expect(coerceDefault(int64, '1.5').keep).toBe(false)
    expect(coerceDefault(int64, '1e3')).toStrictEqual({ keep: true, value: 1000 })
    expect(coerceDefault(int64, '--1').keep).toBe(false)
  })
})

describe('coerceDefault through definitions that name the next one twice (#440)', () => {
  const depth = 60
  const definitions: { [name: string]: { anyOf: { $ref: string }[] } | { const: number } } = {}
  for (let level = 0; level < depth; level += 1) {
    const next = { $ref: `#/$defs/D${level + 1}` }
    definitions[`D${level}`] = { anyOf: [next, { ...next }] }
  }
  definitions[`D${depth}`] = { const: 1 }

  it('reads each definition once, where every level doubled the work', () => {
    expect(coerceDefault({ $ref: '#/$defs/D0' }, 1, definitions)).toStrictEqual({
      keep: true,
      value: 1,
    })
    expect(coerceDefault({ $ref: '#/$defs/D0' }, 2, definitions).keep).toBe(false)
  })

  it('still ends a cycle at the reference', () => {
    const cyclic = {
      Node: { anyOf: [{ $ref: '#/$defs/Node' }, { type: 'integer' as const }] },
    }
    expect(coerceDefault({ $ref: '#/$defs/Node' }, 1, cyclic)).toStrictEqual({
      keep: true,
      value: 1,
    })
  })
})

describe('definitionOf', () => {
  const definitions = { User: { type: 'string' }, 'My Pet': { type: 'number' }, '100%': {} }

  it.each<[string, JSONSchema | undefined]>([
    ['#/$defs/User', { type: 'string' }],
    ['#/definitions/User', { type: 'string' }],
    ['#/components/schemas/User', { type: 'string' }],
    ['#/$defs/My%20Pet', { type: 'number' }],
    // A sequence that is no encoding is read as it is written, and nothing throws.
    ['#/$defs/100%', {}],
    ['#/$defs/Missing', undefined],
    // A name every object inherits is no definition.
    ['#/$defs/constructor', undefined],
    ['#/$defs/User/properties/name', undefined],
    ['#', undefined],
  ])('%s', (ref, expected) => {
    expect(definitionOf(ref, definitions)).toStrictEqual(expected)
  })

  it('names nothing without definitions', () => {
    expect(definitionOf('#/$defs/User', undefined)).toBeUndefined()
  })
})

describe('an object default beside a combinator (#763)', () => {
  const page = { type: 'object', properties: { page: { type: 'integer' } }, required: ['page'] }
  const limit = { type: 'object', properties: { limit: { type: 'integer' } }, required: ['limit'] }
  const cursor = { type: 'object', properties: { cursor: { type: 'string' } } }
  const nested = (key: string) => ({
    properties: { a: { type: 'object', properties: { [key]: { type: 'integer' } } } },
  })

  it.each([
    [
      { ...page, anyOf: [limit, cursor] },
      { page: 1, limit: 2 },
      { page: 1, limit: 2 },
    ],
    [
      { ...page, allOf: [limit] },
      { page: 1, limit: 2 },
      { page: 1, limit: 2 },
    ],
    [{ allOf: [page, limit] }, { page: 1, limit: 2 }, { page: 1, limit: 2 }],
    [
      { ...page, allOf: [limit] },
      { page: '1', limit: '2', x: 3 },
      { page: 1, limit: 2 },
    ],
    [{ ...page, allOf: [{ required: ['page'] }] }, { page: 1, x: 3 }, { page: 1 }],
    [{ ...cursor, required: ['limit'], allOf: [limit] }, { limit: 2 }, { limit: 2 }],
    [{ allOf: [nested('x'), nested('y')] }, { a: { x: 1, y: '2' } }, { a: { x: 1, y: 2 } }],
  ])('%j reads %j as %j', (schema, value, expected) => {
    expect(coerceDefault(schema, value)).toStrictEqual({ keep: true, value: expected })
  })

  it.each([
    [{ ...page, allOf: [limit] }, { page: 1 }],
    [{ ...page, allOf: [limit] }, { limit: 2 }],
    [{ ...page, allOf: [{ properties: { page: { type: 'boolean' } } }] }, { page: 1 }],
  ])('%j drops %j', (schema, value) => {
    expect(coerceDefault(schema, value)).toStrictEqual({ keep: false, value })
  })
})
