// `Cafue9` is `café` with its non-ASCII code point encoded, the identifier under test.
// cspell:ignore Cafue
import { describe, expect, it } from 'vite-plus/test'

import { isRecord, toPascalCase } from './index.js'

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
