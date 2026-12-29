import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vite-plus/test'

import { deepEqualExpression, isJsonEqual, jsonLiteral } from './value.js'

/** The expression as a predicate, to run it. */
function predicate(value: unknown): (input: unknown) => boolean {
  const run: unknown = runInNewContext(`(input) => ${deepEqualExpression(value, 'input')}`)
  return (input) => typeof run === 'function' && Reflect.apply(run, undefined, [input]) === true
}

describe('deepEqualExpression', () => {
  it('matches an object regardless of key order, and nothing more or less', () => {
    const equal = predicate({ a: [1, null], b: { c: 'x' } })
    expect(equal({ b: { c: 'x' }, a: [1, null] })).toBe(true)
    expect(equal({ a: [1, null], b: { c: 'x' }, d: 1 })).toBe(false)
    expect(equal({ a: [1], b: { c: 'x' } })).toBe(false)
    expect(equal({ a: [1, null], b: { c: 'y' } })).toBe(false)
    expect(equal([1, null])).toBe(false)
    expect(equal(null)).toBe(false)
  })

  it('matches an array item by item', () => {
    const equal = predicate([1, [2], { a: true }])
    expect(equal([1, [2], { a: true }])).toBe(true)
    expect(equal([1, [2], { a: true }, 4])).toBe(false)
    expect(equal([[2], 1, { a: true }])).toBe(false)
    expect(equal({ 0: 1, 1: [2], 2: { a: true }, length: 3 })).toBe(false)
  })

  it('compares a primitive with ===, and reads an inherited key as absent', () => {
    expect(predicate('a')('a')).toBe(true)
    expect(predicate(null)(undefined)).toBe(false)
    expect(predicate({ toString: 1 })({})).toBe(false)
  })
})

/** Whether `value` is an object holding `__proto__` as an own key. */
function isRecordWithOwnProto(value: unknown) {
  return typeof value === 'object' && value !== null && Object.hasOwn(value, '__proto__')
}

describe('jsonLiteral (#161)', () => {
  it('writes a JSON value as JSON.stringify does, with __proto__ computed at any depth', () => {
    const value = JSON.parse('{"a":[{"__proto__":{"x":1}}],"__proto__":null}')
    expect(jsonLiteral(value)).toBe('{"a":[{["__proto__"]:{"x":1}}],["__proto__"]:null}')
    expect(jsonLiteral({ a: 'b' })).toBe(JSON.stringify({ a: 'b' }))
    const evaluated: unknown = runInNewContext(`(${jsonLiteral(value)})`)
    expect(isRecordWithOwnProto(evaluated)).toBe(true)
  })

  it('reads a value as JSON.stringify does: toJSON, and null for an unwritable array item', () => {
    expect(jsonLiteral(new Date('2024-01-01T00:00:00.000Z'))).toBe('"2024-01-01T00:00:00.000Z"')
    expect(jsonLiteral([1, undefined])).toBe('[1,null]')
    expect(jsonLiteral({ a: undefined, b: 1, c: () => 1 })).toBe('{"b":1}')
  })
})

describe('isJsonEqual (#865)', () => {
  it.each<[unknown, unknown, boolean]>([
    [1, 1, true],
    [1, 2, false],
    [null, null, true],
    [null, {}, false],
    ['1', 1, false],
    [{ a: 1, b: 2 }, { b: 2, a: 1 }, true],
    [{ a: 1 }, { a: 1, b: 2 }, false],
    [{ a: 1, b: 2 }, { a: 1 }, false],
    [{ a: undefined }, { b: undefined }, false],
    [[1, 2], [1, 2], true],
    [[1, 2], [2, 1], false],
    [[1], { 0: 1 }, false],
    [[{ a: [1] }], [{ a: [1] }], true],
    [new Date('2024-01-01'), new Date('2024-01-01'), true],
    [new Date('2024-01-01'), new Date('2025-06-01'), false],
    [new Date('2024-01-01'), {}, false],
    [new Date('2024-01-01'), '2024-01-01T00:00:00.000Z', true],
    ['2024-01-01T00:00:00.000Z', new Date('2024-01-01'), true],
  ])('%j and %j → %j', (left, right, expected) => {
    expect(isJsonEqual(left, right)).toBe(expected)
  })
})
