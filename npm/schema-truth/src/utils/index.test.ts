import { describe, expect, it } from 'vite-plus/test'

import { normalizeTypes, walkOnce } from './index.js'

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
