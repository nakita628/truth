// `Cafue9` is `café` with its non-ASCII code point encoded, the identifier under test.
// cspell:ignore Cafue
import { describe, expect, it } from 'vite-plus/test'

import {
  analyzeGraph,
  isRecord,
  makeSafeKey,
  toIdentifierPascalCase,
  toPascalCase,
} from './index.js'

describe('toPascalCase', () => {
  it('capitalizes a single word', () => {
    expect(toPascalCase('limit')).toBe('Limit')
  })
  it('joins underscore-separated words', () => {
    expect(toPascalCase('created_at')).toBe('CreatedAt')
  })
  it('joins hyphen-separated words', () => {
    expect(toPascalCase('x-total')).toBe('XTotal')
  })
  it('joins dot-separated words', () => {
    expect(toPascalCase('foo.bar')).toBe('FooBar')
  })
  it('collapses consecutive separators', () => {
    expect(toPascalCase('foo__bar')).toBe('FooBar')
  })
  it('leaves an already-PascalCase word unchanged', () => {
    expect(toPascalCase('Limit')).toBe('Limit')
  })
  it('returns an empty string for empty input', () => {
    expect(toPascalCase('')).toBe('')
  })
  it('does not identifier-escape a digit-leading word (no separator)', () => {
    expect(toPascalCase('1foo')).toBe('1foo')
  })
})

describe('toIdentifierPascalCase', () => {
  it('capitalizes a single word', () => {
    expect(toIdentifierPascalCase('User')).toBe('User')
  })
  it('joins separated words', () => {
    expect(toIdentifierPascalCase('user_profile')).toBe('UserProfile')
  })
  it('prefixes and escapes a digit-leading word', () => {
    expect(toIdentifierPascalCase('1foo')).toBe('_1Foo')
  })
  it('prefixes a digits-only word without inner escaping', () => {
    expect(toIdentifierPascalCase('123')).toBe('_123')
  })
  it('does not inner-escape when the char after the digit is uppercase', () => {
    expect(toIdentifierPascalCase('1Foo')).toBe('_1Foo')
  })
  it('falls back to Schema for empty input', () => {
    expect(toIdentifierPascalCase('')).toBe('Schema')
  })
  it('falls back to Schema for separator-only input', () => {
    expect(toIdentifierPascalCase('---')).toBe('Schema')
  })
  it('encodes non-ASCII characters as u<hex>', () => {
    expect(toIdentifierPascalCase('café')).toBe('Cafue9')
  })
  it('maps distinct non-ASCII names to distinct identifiers (injective)', () => {
    expect(toIdentifierPascalCase('あ')).toBe('U3042')
  })
})

describe('makeSafeKey', () => {
  it('leaves a bare identifier unquoted', () => {
    expect(makeSafeKey('limit')).toBe('limit')
  })
  it('leaves an underscore identifier unquoted', () => {
    expect(makeSafeKey('_x')).toBe('_x')
  })
  it('leaves a dollar identifier unquoted', () => {
    expect(makeSafeKey('$x')).toBe('$x')
  })
  it('quotes a hyphenated key', () => {
    expect(makeSafeKey('X-Request-ID')).toBe('"X-Request-ID"')
  })
  it('quotes a digit-leading key', () => {
    expect(makeSafeKey('200')).toBe('"200"')
  })
  it('quotes an empty key', () => {
    expect(makeSafeKey('')).toBe('""')
  })
  it('quotes a dotted key', () => {
    expect(makeSafeKey('a.b')).toBe('"a.b"')
  })
  it('does not quote a reserved word (valid object key in TS)', () => {
    expect(makeSafeKey('class')).toBe('class')
  })
})

describe('critical identifier edge cases', () => {
  it('toIdentifierPascalCase escapes only the first digit-letter boundary (current behavior)', () => {
    expect(toIdentifierPascalCase('1a2b')).toBe('_1A2b')
  })

  it('toIdentifierPascalCase encodes a surrogate-pair emoji by codepoint', () => {
    expect(toIdentifierPascalCase('😀')).toBe('U1f600')
  })

  it('toIdentifierPascalCase collides separator variants (known non-injective case)', () => {
    expect(toIdentifierPascalCase('user-profile')).toBe('UserProfile')
    expect(toIdentifierPascalCase('user_profile')).toBe('UserProfile')
    expect(toIdentifierPascalCase('user.profile')).toBe('UserProfile')
  })

  it('makeSafeKey leaves __proto__ bare (valid identifier shape)', () => {
    expect(makeSafeKey('__proto__')).toBe('__proto__')
  })

  it('makeSafeKey quotes control-character keys safely', () => {
    expect(makeSafeKey('a\nb')).toBe('"a\\nb"')
  })
})

describe('isRecord', () => {
  it('is true for a plain object', () => {
    expect(isRecord({})).toBe(true)
    expect(isRecord({ a: 1 })).toBe(true)
  })
  it('is true for a null-prototype object', () => {
    expect(isRecord(Object.create(null))).toBe(true)
  })
  it('is false for null', () => {
    expect(isRecord(null)).toBe(false)
  })
  it('is false for an array', () => {
    expect(isRecord([])).toBe(false)
  })
  it('is false for primitives', () => {
    expect(isRecord('s')).toBe(false)
    expect(isRecord(1)).toBe(false)
    expect(isRecord(true)).toBe(false)
    expect(isRecord(undefined)).toBe(false)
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
