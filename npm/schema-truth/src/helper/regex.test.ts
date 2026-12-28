import { describe, expect, it } from 'vite-plus/test'

import {
  regexConstructor,
  regexLiteral,
  regexParts,
  typeboxPattern,
  typeboxPatternKey,
} from './regex.js'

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
    // A class that is never closed takes the closing slash and the code after it (#827).
    ['([', 'new globalThis.RegExp("([")'],
    ['a[b\\]', 'new globalThis.RegExp("a[b\\\\]")'],
    ['(?i)a[b', 'new globalThis.RegExp("a[b","i")'],
    ['\\[a', '/\\[a/'],
    ['[[]', '/[[]/'],
    ['[]a', '/[]a/'],
    ['[^]', '/[^]/u'],
  ])('regexLiteral(%j) → %s, one token', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })

  it.each([
    ['(?i)', '/(?:)/iu'],
    ['(?i)*a', 'new globalThis.RegExp("*a","iu")'],
    ['(?i)a[b', 'new globalThis.RegExp("a[b","iu")'],
  ])('typeboxPattern(%j) → %s, one token (#827)', (pattern, expected) => {
    expect(typeboxPattern(pattern)).toBe(expected)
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

describe('a pattern written for another engine (#213)', () => {
  it.concurrent.each<[string, string]>([
    // A leading inline flag group is the flag.
    ['(?i)^(pay|details)$', '/^(pay|details)$/i'],
    [String.raw`(?s)^\s*(\S.*\S|\S)\s*$`, String.raw`/^\s*(\S.*\S|\S)\s*$/su`],
    ['(?m)^a$', '/^a$/m'],
    ['(?si)a', '/a/is'],
    ['(?ii)a', '/a/i'],
    [String.raw`(?i)^\p{L}+$`, String.raw`/^\p{L}+$/iu`],
    // A Python named group and its backreference.
    ['(?P<mimetype>[a-z]+)', '/(?<mimetype>[a-z]+)/'],
    ['^(?P<q>["\'])x(?P=q)$', String.raw`/^(?<q>["'])x\k<q>$/`],
    // A Java property: `Is` and a property, a script, or a name of its own.
    [String.raw`([A-Za-z\-' 0-9._]|\p{IsLetter})*`, String.raw`/([A-Za-z\-' 0-9._]|\p{Letter})*/u`],
    [String.raw`\p{IsLatin}`, String.raw`/\p{Script=Latin}/u`],
    [String.raw`\P{IsDigit}`, String.raw`/\P{Nd}/u`],
    [String.raw`[\p{IsAlphabetic}\p{IsTitlecase}]`, String.raw`/[\p{Alphabetic}\p{Lt}]/u`],
    // A POSIX class is its ASCII characters.
    [String.raw`\p{Print}+`, String.raw`/[\x20-\x7E]+/`],
    [String.raw`\P{Print}`, String.raw`/[^\x20-\x7E]/u`],
    [String.raw`[\p{Alnum}_]`, '/[a-zA-Z0-9_]/'],
    [String.raw`\p{Digit}\p{XDigit}`, '/[0-9][0-9a-fA-F]/'],
    [
      String.raw`\p{Punct}\p{Graph}\p{Blank}\p{Cntrl}\p{Space}`,
      String.raw`/[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E][\x21-\x7E][\x20\t][\x00-\x1F\x7F][\x20\t\n\x0B\f\r]/`,
    ],
  ])('regexLiteral(%j) -> %s', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
    // The literal is one JavaScript accepts.
    const flags = expected.slice(expected.lastIndexOf('/') + 1)
    expect(() => new RegExp(expected.slice(1, expected.lastIndexOf('/')), flags)).not.toThrow()
  })

  it.concurrent.each<[string, string]>([
    // What JavaScript has no way to say keeps its text, and the type check reports it.
    [String.raw`(\.(?i)(jpeg|pdf))$`, String.raw`/(\.(?i)(jpeg|pdf))$/`],
    ['(?x)a b', '/(?x)a b/'],
    ['(?-i)a', '/(?-i)a/'],
    [String.raw`\p{InGreek}`, String.raw`/\p{InGreek}/u`],
    [String.raw`\p{IsNothing}`, String.raw`/\p{IsNothing}/u`],
    [String.raw`[^\P{Print}]`, String.raw`/[^\P{Print}]/u`],
    // Text that only looks like one of them is not touched.
    [String.raw`\(?P<a>`, String.raw`/\(?P<a>/`],
    ['[(?P<a>]', '/[(?P<a>]/'],
    [String.raw`\\p{Print}`, String.raw`/\\p{Print}/`],
    ['a(?i)', '/a(?i)/'],
  ])('regexLiteral(%j) keeps %s', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })

  it('gives a constructor the same source and flags', () => {
    expect(regexConstructor('(?i)^(pay|details)$')).toBe(
      'new globalThis.RegExp("^(pay|details)$","i")',
    )
    expect(regexConstructor(String.raw`(?m)^\p{IsLetter}$`)).toBe(
      String.raw`new globalThis.RegExp("^\\p{Letter}$","mu")`,
    )
  })

  it.each([
    [
      String.raw`(?P<a>\p{IsLetter})`,
      String.raw`"(?<a>\\p{Letter})"`,
      String.raw`(?<a>\p{Letter})`,
    ],
    [String.raw`^\d\-\d\_$`, String.raw`"^\\d-\\d_$"`, String.raw`^\d-\d_$`],
    ['^{a]$', String.raw`"^\\{a\\]$"`, String.raw`^\{a\]$`],
    ['(?i)^a/b$', String.raw`/^a\/b$/iu`, '(?i:^a/b$)'],
    ['(', '"("', '('],
  ])('writes %j for TypeBox, which compiles it with u (#744)', (pattern, option, key) => {
    expect(typeboxPattern(pattern)).toBe(option)
    expect(typeboxPatternKey(pattern)).toBe(key)
  })
})

describe('a pattern that can match half of a character (#743)', () => {
  it.each([
    ['^.$', '/^.$/u'],
    ['^[^a]$', '/^[^a]$/u'],
    [String.raw`^\S$`, String.raw`/^\S$/u`],
    [String.raw`^[\W]$`, String.raw`/^[\W]$/u`],
    [String.raw`^\D\-$`, String.raw`/^\D-$/u`],
    [String.raw`^[\uD800-\uDBFF]`, String.raw`/^[\uD800-\uDBFF]/u`],
    // `u` refuses it, so it stays as it was.
    [String.raw`^.\1\2(a)$`, String.raw`/^.\1\2(a)$/`],
  ])('reads %j by code point where u can', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })

  it.each([
    ['^[a.]$', '/^[a.]$/'],
    [String.raw`^a\.b$`, String.raw`/^a\.b$/`],
    [String.raw`^\\S$`, String.raw`/^\\S$/`],
    [String.raw`^[\]^]$`, String.raw`/^[\]^]$/`],
    ['^[a-z]+$', '/^[a-z]+$/'],
  ])('leaves %j without u', (pattern, expected) => {
    expect(regexLiteral(pattern)).toBe(expected)
  })
})
