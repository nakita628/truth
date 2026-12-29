import { describe, expect, it } from 'vite-plus/test'

import { isRefusedValue } from './refused-value.js'
import { sanitizeSchema } from './sanitize.js'
import { propertyNamesKeyCheck } from './unevaluated.js'

describe('isRefusedValue (#733)', () => {
  it.each<[Parameters<typeof isRefusedValue>[0], unknown]>([
    [{ required: ['id'] }, {}],
    [{ minProperties: 1 }, {}],
    [{ maxProperties: 0 }, { a: 1 }],
    [{ properties: { id: { type: 'integer' } } }, { id: 'x' }],
    [{ properties: { id: { const: 1 } } }, { id: 2 }],
    [{ properties: { a: {} }, additionalProperties: false }, { b: 1 }],
    [{ minItems: 1 }, []],
    [{ maxItems: 1 }, [1, 2]],
    [{ items: { type: 'integer' } }, ['a']],
    [{ minLength: 2 }, '😀'],
    [{ maxLength: 1 }, 'ab'],
    [{ pattern: '^a$' }, 'b'],
    [{ minimum: 2 }, 1],
    [{ maximum: 2 }, 3],
    [{ exclusiveMinimum: 1 }, 1],
    [{ exclusiveMaximum: 1 }, 1],
    [{ multipleOf: 2 }, 3],
    [{ multipleOf: 2 }, 2.5],
    [{ multipleOf: 0.1 }, 0.35],
  ])('%j refuses %j', (schema, value) => {
    expect(isRefusedValue(schema, value)).toBe(true)
  })

  it.each<[Parameters<typeof isRefusedValue>[0], unknown]>([
    [{ required: ['id'], minItems: 1, minLength: 1, minimum: 1 }, null],
    [{ required: ['id'] }, []],
    [{ properties: { id: { $ref: '#/$defs/Id' } } }, { id: 'x' }],
    [{ properties: { id: { type: 'string', nullable: true } } }, { id: null }],
    [{ additionalProperties: false, patternProperties: { '^b': {} } }, { b: 1 }],
    [{ prefixItems: [{}], items: { type: 'integer' } }, ['a']],
    [{ maxLength: 1 }, '😀'],
    [{ pattern: '(' }, 'a'],
    [{ minLength: 9 }, 1],
    [{ multipleOf: 2 }, 4],
    [{ multipleOf: 0.1 }, 0.3],
    [{ multipleOf: 0 }, 3],
  ])('%j does not refuse %j', (schema, value) => {
    expect(isRefusedValue(schema, value)).toBe(false)
  })
})

describe('an enum or a const beside keywords (#733)', () => {
  it('keeps the values the keywords take', () => {
    expect(
      sanitizeSchema({ type: 'object', required: ['id'], enum: [{}, { id: 1 }] }),
    ).toStrictEqual({ type: 'object', required: ['id'], enum: [{ id: 1 }] })
  })

  it('takes no value where the keywords refuse all of them', () => {
    expect(
      sanitizeSchema({ enum: ['a'], minLength: 2, description: 'd', 'x-error-message': 'm' }),
    ).toStrictEqual({ description: 'd', 'x-error-message': 'm', not: {} })
    expect(sanitizeSchema({ const: 'a', minLength: 2 })).toStrictEqual({ not: {} })
  })

  it('allows no key where the names are all refused', () => {
    expect(propertyNamesKeyCheck(sanitizeSchema({ enum: ['a'], minLength: 2 }), 'input')).toBe(
      'globalThis.Object.keys(input).length===0',
    )
  })

  it('keeps the values that multipleOf takes (#864)', () => {
    expect(sanitizeSchema({ type: 'integer', enum: [1, 2, 3, 4], multipleOf: 2 })).toStrictEqual({
      type: 'integer',
      enum: [2, 4],
      multipleOf: 2,
    })
    expect(sanitizeSchema({ type: 'number', enum: [0.3, 0.35], multipleOf: 0.1 })).toStrictEqual({
      type: 'number',
      enum: [0.3],
      multipleOf: 0.1,
    })
    expect(sanitizeSchema({ type: 'integer', const: 3, multipleOf: 2 })).toStrictEqual({ not: {} })
  })

  it('keeps a const the enum beside it lists (#865)', () => {
    expect(sanitizeSchema({ const: 2, enum: [2, 3] })).toStrictEqual({ const: 2, enum: [2, 3] })
    expect(sanitizeSchema({ const: { a: 1, b: 2 }, enum: [{ b: 2, a: 1 }] })).toStrictEqual({
      const: { a: 1, b: 2 },
      enum: [{ b: 2, a: 1 }],
    })
  })

  it('takes no value where the enum beside a const does not list it (#865)', () => {
    expect(sanitizeSchema({ const: 1, enum: [2, 3] })).toStrictEqual({ not: {} })
    expect(sanitizeSchema({ const: { a: 1 }, enum: [{ a: 1, b: 2 }] })).toStrictEqual({ not: {} })
    expect(sanitizeSchema({ const: [1], enum: [[1, 2]] })).toStrictEqual({ not: {} })
  })

  it('keeps the values of another type than the one named', () => {
    const schema = { type: 'string', enum: [1, 2] } as const
    expect(sanitizeSchema(schema)).toStrictEqual(schema)
  })
})
