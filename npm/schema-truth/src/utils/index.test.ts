import { describe, expect, it } from 'vite-plus/test'

import { analyzeGraph, normalizeTypes, ownValue, safeDecode, walkOnce } from './index.js'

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

describe('analyzeGraph', () => {
  it.each<
    [
      string,
      readonly string[],
      { readonly [node: string]: readonly string[] },
      readonly string[],
      readonly (readonly [string, readonly string[]])[],
    ]
  >([
    ['no node', [], {}, [], []],
    ['a node that leads nowhere', ['a'], {}, ['a'], []],
    ['a chain, what is reached first', ['a'], { a: ['b'], b: ['c'] }, ['c', 'b', 'a'], []],
    [
      'a node two nodes lead to, once',
      ['a'],
      { a: ['b', 'c'], b: ['d'], c: ['d'] },
      ['d', 'b', 'c', 'a'],
      [],
    ],
    ['a node that leads to itself', ['a'], { a: ['a'] }, ['a'], [['a', ['a']]]],
    [
      'a mutual cycle',
      ['a'],
      { a: ['b'], b: ['a'] },
      ['a', 'b'],
      [
        ['a', ['a', 'b']],
        ['b', ['a', 'b']],
      ],
    ],
    [
      'a cycle closed before what leads to it',
      ['a'],
      { a: ['b'], b: ['c'], c: ['b', 'd'] },
      ['d', 'b', 'c', 'a'],
      [
        ['b', ['b', 'c']],
        ['c', ['b', 'c']],
      ],
    ],
    [
      'two cycles, one reached from the other',
      ['a', 'x'],
      { a: ['b'], b: ['a', 'x'], x: ['y'], y: ['x'] },
      ['x', 'y', 'a', 'b'],
      [
        ['x', ['x', 'y']],
        ['y', ['x', 'y']],
        ['a', ['a', 'b']],
        ['b', ['a', 'b']],
      ],
    ],
    [
      'every node of a cycle another path closes',
      ['a'],
      { a: ['b', 'c'], b: ['d'], c: ['d'], d: ['a'] },
      ['a', 'b', 'd', 'c'],
      [
        ['a', ['a', 'b', 'd', 'c']],
        ['b', ['a', 'b', 'd', 'c']],
        ['d', ['a', 'b', 'd', 'c']],
        ['c', ['a', 'b', 'd', 'c']],
      ],
    ],
    ['each start once, in the order given', ['b', 'a', 'b'], { a: ['b'] }, ['b', 'a'], []],
  ])('%s', (_, nodes, edges, order, cycles) => {
    const found = analyzeGraph(nodes, (node) => edges[node] ?? [])
    expect(found.order).toStrictEqual(order)
    expect([...found.cycles]).toStrictEqual(cycles)
  })

  it('walks a chain longer than the call stack', () => {
    const { order, cycles } = analyzeGraph([0], (node) => (node < 200_000 ? [node + 1] : []))
    expect([order.length, order[0], order.at(-1), cycles.size]).toStrictEqual([
      200_001, 200_000, 0, 0,
    ])
  })

  it('reads the edges of a node once, from any iterable', () => {
    const read: string[] = []
    const edges = new Map([
      ['a', new Set(['b', 'c'])],
      ['b', new Set(['c'])],
    ])
    const { order } = analyzeGraph(edges.keys(), (node) => {
      read.push(node)
      return edges.get(node) ?? []
    })
    expect(order).toStrictEqual(['c', 'b', 'a'])
    expect(read).toStrictEqual(['a', 'b', 'c'])
  })
})

describe('safeDecode', () => {
  it.each<[string, string]>([
    ['User', 'User'],
    ['My%20Pet', 'My Pet'],
    ['%E4%B8%AD%E6%96%87', '中文'],
    // A sequence that is no encoding is read as it is written, and nothing throws.
    ['100%', '100%'],
    ['%ZZ', '%ZZ'],
    ['My%20Pet%', 'My%20Pet%'],
  ])('%s → %s', (value, expected) => {
    expect(safeDecode(value)).toBe(expected)
  })
})
