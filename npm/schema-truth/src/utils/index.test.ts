import { describe, expect, it } from 'vite-plus/test'

import { normalizeTypes, ownValue, walkOnce } from './index.js'

describe('normalizeTypes', () => {
  it('should return empty array if type is undefined', () => {
    expect(normalizeTypes(undefined)).toStrictEqual([])
  })

  it('should wrap string type in array', () => {
    expect(normalizeTypes('string')).toStrictEqual(['string'])
  })

  it('should return the array as is if already array', () => {
    expect(normalizeTypes(['string', 'null'])).toStrictEqual(['string', 'null'])
  })

  it('should wrap number type in array', () => {
    expect(normalizeTypes('number')).toStrictEqual(['number'])
  })

  it('should handle "null" as string', () => {
    expect(normalizeTypes('null')).toStrictEqual(['null'])
  })

  it('should handle mixed type array', () => {
    expect(normalizeTypes(['integer', 'null'])).toStrictEqual(['integer', 'null'])
  })
})

// #440: a definition named many times is read once.
describe('walkOnce', () => {
  it('reads a node once for each key', () => {
    const walk = walkOnce<number>()
    const node = {}
    const calls: unknown[] = []
    const read = (key: unknown) =>
      walk.read(node, key, () => {
        calls.push(key)
        return calls.length
      })
    expect([read('a'), read('a'), read('b'), read('a')]).toStrictEqual([1, 1, 2, 1])
    expect(calls).toStrictEqual(['a', 'b'])
  })

  it('does not keep a result read while a cycle was cut', () => {
    const walk = walkOnce<number>()
    const node = {}
    const cutting = () => {
      walk.cut()
      return 1
    }
    expect(walk.read(node, undefined, cutting)).toBe(1)
    expect(walk.read(node, undefined, () => 2)).toBe(2)
    expect(walk.read(node, undefined, () => 3)).toBe(2)
  })
})

describe('ownValue', () => {
  const table = { email: 'email()', uuid: 'uuid()' } as const
  // A parsed document holds `__proto__` and `constructor` as members of its own.
  const parsed: { readonly [k: string]: unknown } = JSON.parse(
    '{"__proto__":{"type":"string"},"constructor":1,"a":null}',
  )

  it.concurrent.each<[{ readonly [k: string]: unknown }, PropertyKey, unknown]>([
    [table, 'email', 'email()'],
    [table, 'uuid', 'uuid()'],
    [table, 'date', undefined],
    [table, '', undefined],
    [table, 'constructor', undefined],
    [table, 'toString', undefined],
    [table, 'hasOwnProperty', undefined],
    [table, '__proto__', undefined],
    [table, Symbol.iterator, undefined],
    [parsed, '__proto__', { type: 'string' }],
    [parsed, 'constructor', 1],
    [parsed, 'a', null],
    [parsed, 'toString', undefined],
  ])('ownValue(%o, %o) -> %o', (held, key, expected) => {
    expect(ownValue(held, key)).toStrictEqual(expected)
  })

  it('is typed as what the table holds', () => {
    const held = ownValue(table, 'uuid') satisfies 'email()' | 'uuid()' | undefined
    expect(held).toBe('uuid()')
  })
})
