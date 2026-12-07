import { describe, expect, it } from 'vite-plus/test'

import { regexConstructor, regexLiteral, regexParts } from './regex.js'

describe('regexLiteral', () => {
  it.concurrent.each<[string, string]>([
    ['^[a-z]+$', '/^[a-z]+$/'],
    ['^\\p{L}+$', '/^\\p{L}+$/u'],
    ['^\\P{N}$', '/^\\P{N}$/u'],
    ['\\u{1F600}', '/\\u{1F600}/u'],
    ['a/b', '/a\\/b/'],
    ['a\\/b', '/a\\/b/'],
    ['^\\d{4}-\\d{2}-\\d{2}$', '/^\\d{4}-\\d{2}-\\d{2}$/'],
    ['^[\\x00-\\x{FFFF}]*$', '/^[\\x00-\\uFFFF]*$/'],
    ['\\x{41}', '/\\u0041/'],
    ['\\x{1F600}', '/\\u{1F600}/u'],
    ['\\\\x{FFFF}', '/\\\\x{FFFF}/'],
  ])('regexLiteral(%j) → %j', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })
})

describe('regex flags and literals (#175)', () => {
  it.each<[string, string]>([
    // An escaped backslash before a slash leaves the slash unescaped.
    ['a\\\\/b', '/a\\\\\\/b/'],
    // An escaped slash stays as it is.
    ['a\\/b', '/a\\/b/'],
    // A line terminator is escaped, so the literal is one token.
    ['a\nb', '/a\\nb/'],
    // An escaped `\p{` is text: no `u`.
    ['^\\\\p{x}$', '/^\\\\p{x}$/'],
    // A literal character above U+FFFF needs `u` to be one character.
    ['[😀-😂]', '/[😀-😂]/u'],
  ])('regexLiteral(%j) → %s', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })

  it.each(['a\\\\/b', 'a\\/b', 'a\nb', '[😀-😂]', '^\\\\p{x}$'])(
    'regexLiteral(%j) parses as a literal',
    (pattern) => {
      // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
      expect(() => new Function(`return ${regexLiteral(pattern)}`)()).not.toThrow()
    },
  )

  it.each<[string, string]>([
    // `u` refuses the identity escape `\_`: it is written as the `_` it already meant.
    ['^\\p{L}\\_$', '/^\\p{L}_$/u'],
    ['^[a-z\\_😀]+$', '/^[a-z_😀]+$/u'],
    // `-` stays escaped in a class, where `u` takes it.
    ['^[\\p{L}\\-]+$', '/^[\\p{L}\\-]+$/u'],
  ])('regexLiteral(%j) → %s, compiling with u', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
    // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
    expect(() => new Function(`return ${regexLiteral(pattern)}`)()).not.toThrow()
  })

  it('drops u when only a literal astral character asked for it and u still refuses', () => {
    // A backreference to no group is an octal escape without `u` only.
    expect(regexParts('^😀\\2').flags).toBe('')
  })

  it.each([
    ['^\\p{L}]$', '/^\\p{L}\\]$/u'],
    ['^\\p{L}{$', '/^\\p{L}\\{$/u'],
    ['^\\p{L}{2}$', '/^\\p{L}{2}$/u'],
    ['^\\p{L}\\01$', '/^\\p{L}\\x01$/u'],
    ['^[\\p{L}\\B]$', '/^[\\p{L}B]$/u'],
    ['^\\p{L}\\8$', '/^\\p{L}8$/u'],
    ['^\\p{L}\\c$', '/^\\p{L}\\\\c$/u'],
    ['^😀{', '/^😀\\{/u'],
  ])('regexLiteral(%j) → %s, the Annex B reading written for u', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
    // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
    expect(() => new Function(`return ${regexLiteral(pattern)}`)()).not.toThrow()
  })

  it('reads an escaped surrogate pair as asking for u', () => {
    expect(regexLiteral('^[\\uD83D\\uDE00-\\uD83D\\uDE4F]+$')).toBe(
      '/^[\\uD83D\\uDE00-\\uD83D\\uDE4F]+$/u',
    )
  })

  it.each([
    ['', '/(?:)/'],
    ['a\\', '/a\\\\/'],
    ['*a', 'new globalThis.RegExp("*a")'],
  ])('regexLiteral(%j) → %s, one token', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })

  it.each<[string, string]>([
    ['^\\p{L}\\_$', 'u'],
    ['[😀-😂]', 'u'],
    ['^\\x{1F600}$', 'u'],
    ['^[a-z]+$', ''],
  ])('regexParts(%j) has the flags %j', (pattern, flags) => {
    expect(regexParts(pattern).flags).toBe(flags)
  })

  it('keeps u on a constructor, with the identity escapes u refuses written as text', () => {
    expect(regexConstructor('^\\p{L}\\_$')).toBe('new globalThis.RegExp("^\\\\p{L}_$","u")')
  })
})
