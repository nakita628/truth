/** A character above U+FFFF (a surrogate pair). */
const ASTRAL = /[\u{10000}-\u{10FFFF}]/u

/**
 * The source and flags a JSON Schema `pattern` compiles with in JavaScript. A Perl hex
 * escape `\x{HHHH}` is rewritten to `\uHHHH` (or `\u{HHHHH}` above U+FFFF): TypeScript
 * rejects `\x{` (TS1125) and, without `u`, V8 reads it as an identity escape. The `u` flag
 * is set for an unescaped `\p{` / `\P{` / `\u{`, a rewritten code point above U+FFFF, or a
 * literal character above U+FFFF, which only `u` reads as one character: the pattern means
 * them, so a pattern that does not compile with `u` throws instead of matching other text.
 */
export function regexParts(pattern: string) {
  const rewritten = rewriteBracedHex(pattern)
  const unicode =
    rewritten.unicode || hasUnicodeEscape(rewritten.pattern) || ASTRAL.test(rewritten.pattern)
  return { source: rewritten.pattern, flags: unicode ? 'u' : '' }
}

/**
 * Build a JavaScript regular-expression literal from a JSON Schema `pattern`, with the
 * flags {@link regexParts} gives it. An unescaped `/` and a line terminator are escaped, so
 * the literal stays one token. A pattern that does not compile with its flags is written
 * as {@link regexConstructor} instead, so the engine reports it rather than the parser.
 *
 * @example
 * ```ts
 * regexLiteral('^[a-z]+$')      // '/^[a-z]+$/'
 * regexLiteral('^\\p{L}+$')     // '/^\\p{L}+$/u'
 * regexLiteral('a/b')           // '/a\\/b/'
 * regexLiteral('\\x{FFFF}')     // '/\\uFFFF/'
 * ```
 */
export function regexLiteral(pattern: string) {
  const { source, flags } = regexParts(pattern)
  if (!compiles(source, flags)) return regexConstructor(pattern)
  return `/${literalBody(source)}/${flags}`
}

/** A regex source as a literal body: an unescaped `/` and each line terminator escaped. */
export function literalBody(source: string) {
  const terminators: { readonly [char: string]: string } = {
    '\n': 'n',
    '\r': 'r',
    '\u2028': 'u2028',
    '\u2029': 'u2029',
  }
  let out = ''
  for (let index = 0; index < source.length; index++) {
    const char = source.charAt(index)
    if (char === '\\') {
      const next = source.charAt(index + 1)
      out += `\\${terminators[next] ?? next}`
      index += 1
    } else if (char === '/') {
      out += '\\/'
    } else {
      const escaped = terminators[char]
      out += escaped === undefined ? char : `\\${escaped}`
    }
  }
  return out
}

/**
 * A `new RegExp(...)` expression for a JSON Schema `pattern`, for a check built inside a
 * callback: the pattern is a JSON string, so a `/`, an escaped backslash or a line
 * terminator needs no rewriting, and a pattern the engine rejects throws when the check
 * runs instead of when the generated module loads. Its flags are {@link regexParts}'s.
 *
 * @example
 * ```ts
 * regexConstructor('^[a-z]+$')  // 'new RegExp("^[a-z]+$")'
 * regexConstructor('^\\p{L}+$')  // 'new RegExp("^\\\\p{L}+$","u")'
 * ```
 */
export function regexConstructor(pattern: string) {
  const { source, flags } = regexParts(pattern)
  return `new RegExp(${JSON.stringify(source)}${flags === '' ? '' : `,"${flags}"`})`
}

/** Whether `pattern` has a `\p{`, `\P{` or `\u{` whose backslash is not itself escaped. */
function hasUnicodeEscape(pattern: string) {
  for (let index = 0; index < pattern.length; index++) {
    if (pattern.charAt(index) !== '\\') continue
    const next = pattern.charAt(index + 1)
    if ('pPu'.includes(next) && next !== '' && pattern.charAt(index + 2) === '{') return true
    index += 1
  }
  return false
}

function compiles(pattern: string, flags: string) {
  try {
    return new RegExp(pattern, flags).flags === flags
  } catch {
    return false
  }
}

/**
 * The pattern with braced hex escapes (`\x{hex}`) rewritten to JavaScript unicode
 * escapes. A code point above U+FFFF needs the `u` flag (`unicode`). An
 * already-escaped backslash (`\\x{FFFF}`) is left as text.
 */
export function patternSource(pattern: string) {
  return rewriteBracedHex(pattern).pattern
}

function rewriteBracedHex(pattern: string) {
  let unicode = false
  let out = ''
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern.charAt(index)
    if (char === '\\' && pattern.charAt(index + 1) === '\\') {
      out += '\\\\'
      index += 1
      continue
    }
    if (char === '\\' && pattern.startsWith('x{', index + 1)) {
      const close = pattern.indexOf('}', index + 3)
      const hex = close > index + 3 ? pattern.slice(index + 3, close) : ''
      // Not hex digits: NaN, which no comparison below admits.
      const codePoint = /^[0-9A-Fa-f]+$/u.test(hex) ? Number.parseInt(hex, 16) : Number.NaN
      if (codePoint <= 1_114_111) {
        if (codePoint > 65_535) {
          unicode = true
          out += `\\u{${hex}}`
        } else {
          out += `\\u${hex.padStart(4, '0')}`
        }
        index = close
        continue
      }
    }
    out += char
  }
  return { pattern: out, unicode }
}
