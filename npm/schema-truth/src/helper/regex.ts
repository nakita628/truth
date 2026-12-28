import { ownValue } from '../utils/index.js'

/** A character above U+FFFF (a surrogate pair). */
const ASTRAL = /[\u{10000}-\u{10FFFF}]/u

/** An escaped surrogate pair (`\\uD83D\\uDE00`), which only `u` reads as one code point. */
const ESCAPED_SURROGATE_PAIR =
  /(?<!\\)(?:\\\\)*\\u[Dd][89ABab][0-9A-Fa-f]{2}\\u[Dd][C-Fc-f][0-9A-Fa-f]{2}/u

/** The ASCII characters of the POSIX classes Java names `\p{Print}`, as the body of a class. */
const POSIX_CLASS = {
  Alnum: 'a-zA-Z0-9',
  Blank: String.raw`\x20\t`,
  Cntrl: String.raw`\x00-\x1F\x7F`,
  Digit: '0-9',
  Graph: String.raw`\x21-\x7E`,
  Print: String.raw`\x20-\x7E`,
  Punct: String.raw`\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E`,
  Space: String.raw`\x20\t\n\x0B\f\r`,
  XDigit: '0-9a-fA-F',
} as const

/** The Java binary properties (`\p{IsDigit}`) JavaScript knows under another name. */
const IS_PROPERTY = { Digit: 'Nd', Titlecase: 'Lt' } as const

/**
 * A `\p{name}` or `\P{name}` escape as JavaScript reads it. A name JavaScript knows is kept.
 * Java's `IsLetter` or `IsLatin` loses its `Is` and is tried as a property and as a script,
 * and a POSIX class (`Print`, `Alnum`) is written as its ASCII characters: a class of its
 * own outside one, its body inside one. A name still unknown, and a negated POSIX class
 * inside a class, keep their text, which the engine and the type check then report.
 */
function propertyEscape(isNegated: boolean, name: string, isInClass: boolean) {
  const escape = (known: string) => `\\${isNegated ? 'P' : 'p'}{${known}}`
  if (compiles(`\\p{${name}}`, 'u')) return escape(name)
  if (name.startsWith('Is')) {
    const rest = name.slice(2)
    const known = [rest, `Script=${rest}`, ownValue(IS_PROPERTY, rest)].find(
      (candidate) => candidate !== undefined && compiles(`\\p{${candidate}}`, 'u'),
    )
    return escape(known ?? name)
  }
  const posix = ownValue(POSIX_CLASS, name)
  if (posix === undefined || (isInClass && isNegated)) return escape(name)
  return isInClass ? posix : `[${isNegated ? '^' : ''}${posix}]`
}

/**
 * A pattern written for another engine, as the JavaScript pattern and flags that mean the
 * same. Each of these is a syntax error in JavaScript, so a pattern that already compiles is
 * not changed:
 *
 * - a leading inline flag group `(?i)`, `(?s)`, `(?m)` or a mix of them (Perl, Java, Python)
 *   is the flag;
 * - a Python named group `(?P<name>...)` is `(?<name>...)`, and its backreference
 *   `(?P=name)` is `\k<name>`;
 * - a property JavaScript does not know by that name is {@link propertyEscape}'s.
 *
 * An inline flag group anywhere else, and any other flag (`(?x)`), keep their text.
 */
function fromOtherEngines(pattern: string) {
  const inline = /^\(\?([ims]+)\)/u.exec(pattern)
  const letters = inline?.[1] ?? ''
  const flags = 'ims'
    .split('')
    .filter((letter) => letters.includes(letter))
    .join('')
  const body = inline === null ? pattern : pattern.slice(inline[0].length)
  let out = ''
  let isInClass = false
  for (let index = 0; index < body.length; index++) {
    const char = body.charAt(index)
    if (char === '\\') {
      const property = /^\\([pP])\{([^}]*)\}/u.exec(body.slice(index))
      if (property === null) {
        out += body.slice(index, index + 2)
        index += 1
      } else {
        out += propertyEscape(property[1] === 'P', property[2] ?? '', isInClass)
        index += property[0].length - 1
      }
      continue
    }
    if (isInClass) {
      if (char === ']') isInClass = false
      out += char
      continue
    }
    if (char === '[') isInClass = true
    const group = char === '(' ? /^\(\?P(?:<|=([A-Za-z_]\w*)\))/u.exec(body.slice(index)) : null
    if (group === null) out += char
    else {
      out += group[1] === undefined ? '(?<' : `\\k<${group[1]}>`
      index += group[0].length - 1
    }
  }
  return { pattern: out, flags }
}

/**
 * The source and flags a JSON Schema `pattern` compiles with in JavaScript. A pattern written
 * for another engine is first read by {@link fromOtherEngines}, which gives the `i`, `m` and
 * `s` flags. A Perl hex
 * escape `\x{HHHH}` is rewritten to `\uHHHH` (or `\u{HHHHH}` above U+FFFF): TypeScript
 * rejects `\x{` (TS1125) and, without `u`, V8 reads it as an identity escape.
 *
 * The `u` flag is set for an unescaped `\p{` / `\P{` / `\u{`, a rewritten code point above
 * U+FFFF, a literal character above U+FFFF, which only `u` reads as one character, or one that
 * can match half of one in the value ({@link canMatchHalf}). With
 * `u`, an identity escape `u` refuses (`\_`, `\'`, `\-` outside a class) is written as the
 * character it already meant, so the pattern compiles and means the same. A pattern that
 * still does not compile with `u` keeps it when it uses `\p{...}` (it throws rather than
 * match the text `p{L}`), and drops it when nothing else asked for it.
 */
export function regexParts(pattern: string) {
  const read = fromOtherEngines(pattern)
  const rewritten = rewriteBracedHex(read.pattern)
  const isUnicodeEscape = rewritten.unicode || hasUnicodeEscape(rewritten.pattern)
  const isAstral = ASTRAL.test(rewritten.pattern) || ESCAPED_SURROGATE_PAIR.test(rewritten.pattern)
  if (!isUnicodeEscape && !isAstral && !canMatchHalf(rewritten.pattern)) {
    return { source: rewritten.pattern, flags: read.flags }
  }
  const source = withoutIdentityEscapes(rewritten.pattern)
  const unicode = `${read.flags}u`
  if (isUnicodeEscape || compiles(source, unicode) || !compiles(rewritten.pattern, read.flags)) {
    return { source, flags: unicode }
  }
  return { source: rewritten.pattern, flags: read.flags }
}

/** Whether `value` does not match `pattern`; a pattern that does not compile refuses nothing. */
export function isPatternRefused(pattern: string, value: string) {
  const { source, flags } = regexParts(pattern)
  return compiles(source, flags) && !new RegExp(source, flags).test(value)
}

/**
 * Whether a pattern without `u` can match half of a character above U+FFFF: a `.`, a negated
 * class, `\S`, `\W`, `\D` or the escape of a surrogate. JSON Schema reads a pattern by code
 * point (Core 2020-12 §6.4), so `^.$` takes one emoji (#743). Any other pattern means the same
 * with `u` and without it.
 */
function canMatchHalf(pattern: string) {
  let isInClass = false
  for (let index = 0; index < pattern.length; index++) {
    const char = pattern.charAt(index)
    if (char === '\\') {
      if (/^\\(?:[SWD]|u[dD][89a-fA-F])/u.test(pattern.slice(index))) return true
      index += 1
    } else if (isInClass) {
      isInClass = char !== ']'
    } else if (char === '[') {
      if (pattern.charAt(index + 1) === '^') return true
      isInClass = true
    } else if (char === '.') {
      return true
    }
  }
  return false
}

/** The escapes `u` accepts after a backslash, beside `-` inside a class. */
const UNICODE_ESCAPES: ReadonlySet<string> = new Set(
  '^$\\.*+?()[]{}|/fnrtv0123456789dDwWsSbBpPuxck'.split(''),
)

/**
 * The source rewritten so `u` reads it as the pattern meant without `u` (Annex B): an
 * identity escape `u` refuses is the character it stands for (`\\_` is `_`), `\\8` / `\\9`
 * are digits, a `\\c` with no letter after it is the text `\\c`, `\\B` in a class is `B`, an
 * octal escape is a hex one, and a `]`, `{` or `}` that closes or opens nothing is escaped.
 * A pattern `u` still refuses (a backreference to no group) keeps its text and throws.
 */
function withoutIdentityEscapes(source: string) {
  let out = ''
  let isInClass = false
  for (let index = 0; index < source.length; index++) {
    const char = source.charAt(index)
    if (char === '\\') {
      const next = source.charAt(index + 1)
      // `\p{...}`, `\P{...}` and `\u{...}` are copied through their closing brace.
      const close = source.indexOf('}', index + 2)
      if ('pPu'.includes(next) && source.charAt(index + 2) === '{' && close !== -1) {
        out += source.slice(index, close + 1)
        index = close
        continue
      }
      const octal = /^0[0-7]{1,2}/u.exec(source.slice(index + 1))?.[0]
      if (octal !== undefined && octal.length > 1) {
        out += `\\x${Number.parseInt(octal, 8).toString(16).padStart(2, '0')}`
        index += octal.length
        continue
      }
      const isControl = next === 'c' && /[A-Za-z]/u.test(source.charAt(index + 2))
      if (next === 'c' && !isControl) out += '\\\\c'
      else if (next === '8' || next === '9') out += next
      else if (next === 'B' && isInClass) out += 'B'
      else if (UNICODE_ESCAPES.has(next) || (next === '-' && isInClass) || next === '') {
        out += `\\${next}`
      } else out += next
      index += 1
      continue
    }
    if (isInClass) {
      if (char === ']') isInClass = false
      out += char
    } else if (char === '[') {
      isInClass = true
      out += char
    } else if (char === '{') {
      // A quantifier `{n}`, `{n,}` or `{n,m}` stays; any other brace is the character.
      const quantifier = /^\{\d+(?:,\d*)?\}/u.exec(source.slice(index))?.[0]
      if (quantifier === undefined) out += '\\{'
      else {
        out += quantifier
        index += quantifier.length - 1
      }
    } else if (char === '}' || char === ']') {
      out += `\\${char}`
    } else out += char
  }
  return out
}

/**
 * Build a JavaScript regular-expression literal from a JSON Schema `pattern`, with the
 * flags {@link regexParts} gives it. An unescaped `/` and a line terminator are escaped, so
 * the literal stays one token. A pattern the engine refuses stays a literal, so the type
 * check of the generated code reports it, unless it would not stay one token
 * ({@link regexExpression}).
 *
 * @example
 * ```ts
 * regexLiteral('^[a-z]+$')      // '/^[a-z]+$/'
 * regexLiteral('^\\p{L}+$')     // '/^\\p{L}+$/u'
 * regexLiteral('a/b')           // '/a\\/b/'
 * regexLiteral('\\x{FFFF}')     // '/\\uFFFF/'
 * regexLiteral('a[b')           // 'new globalThis.RegExp("a[b")'
 * ```
 */
export function regexLiteral(pattern: string) {
  const { source, flags } = regexParts(pattern)
  return regexExpression(source, flags)
}

/**
 * The regex of `source` as a literal, or as a constructor when the literal would not end at its
 * closing `/`: a leading `*` opens a block comment (`/*`), and a class that is never closed
 * (`a[b`) takes the `/` and the code after it. The engine refuses such a source anyway, and a
 * constructor reports it.
 */
function regexExpression(source: string, flags: string) {
  if (source.startsWith('*') || hasOpenClass(source)) return constructorOf(source, flags)
  return `/${source === '' ? '(?:)' : literalBody(source)}/${flags}`
}

function hasOpenClass(source: string) {
  let isInClass = false
  for (let index = 0; index < source.length; index++) {
    const char = source.charAt(index)
    if (char === '\\') index += 1
    else if (char === '[') isInClass = true
    else if (char === ']') isInClass = false
  }
  return isInClass
}

/** A regex source as a literal body: an unescaped `/` and each line terminator escaped. */
export function literalBody(source: string) {
  const terminators = {
    '\n': 'n',
    '\r': 'r',
    '\u2028': 'u2028',
    '\u2029': 'u2029',
  } as const
  let out = ''
  for (let index = 0; index < source.length; index++) {
    const char = source.charAt(index)
    if (char === '\\') {
      // A trailing backslash would escape the closing `/`: it is written as a backslash.
      const next = source.charAt(index + 1) || '\\'
      out += `\\${ownValue(terminators, next) ?? next}`
      index += 1
    } else if (char === '/') {
      out += '\\/'
    } else {
      const escaped = ownValue(terminators, char)
      out += escaped === undefined ? char : `\\${escaped}`
    }
  }
  return out
}

/**
 * A `new globalThis.RegExp(...)` expression for a JSON Schema `pattern`, for a check built inside a
 * callback: the pattern is a JSON string, so a `/`, an escaped backslash or a line
 * terminator needs no rewriting, and a pattern the engine rejects throws when the check
 * runs instead of when the generated module loads. Its flags are {@link regexParts}'s.
 *
 * @example
 * ```ts
 * regexConstructor('^[a-z]+$')  // 'new globalThis.RegExp("^[a-z]+$")'
 * regexConstructor('^\\p{L}+$')  // 'new globalThis.RegExp("^\\\\p{L}+$","u")'
 * ```
 */
export function regexConstructor(pattern: string) {
  const { source, flags } = regexParts(pattern)
  return constructorOf(source, flags)
}

function constructorOf(source: string, flags: string) {
  return `new globalThis.RegExp(${JSON.stringify(source)}${flags === '' ? '' : `,"${flags}"`})`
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
 * The source and flags of a pattern for a validator that compiles it with `u` itself
 * (TypeBox): an identity escape `u` refuses is the character it already meant (#744), and what
 * is written for another engine is read as {@link fromOtherEngines} reads it.
 */
function unicodePattern(pattern: string) {
  const { pattern: read, flags } = fromOtherEngines(pattern)
  const { pattern: written } = rewriteBracedHex(read)
  const rewritten = withoutIdentityEscapes(written)
  const isRewritten = !compiles(written, 'u') && compiles(rewritten, 'u')
  return { source: isRewritten ? rewritten : written, flags }
}

/** The `pattern` option of a TypeBox string: a string holds no flags, so one that asks for a flag is a RegExp. */
export function typeboxPattern(pattern: string) {
  const { source, flags } = unicodePattern(pattern)
  return flags === '' ? JSON.stringify(source) : regexExpression(source, `${flags}u`)
}

/** A TypeBox `patternProperties` key, which is always a string: its flags are a modifier group. */
export function typeboxPatternKey(pattern: string) {
  const { source, flags } = unicodePattern(pattern)
  return flags === '' ? source : `(?${flags}:${source})`
}

/**
 * The pattern with braced hex escapes (`\x{hex}`) rewritten to JavaScript unicode
 * escapes. A code point above U+FFFF needs the `u` flag (`unicode`). An
 * already-escaped backslash (`\\x{FFFF}`) is left as text.
 */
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

/**
 * The patterns one emitted check tests keys against, each compiled at most once for the
 * check rather than once per key. `name` gives the expression a pattern is tested with:
 * its variable (`$re0`, `$re1`, ... in the order first asked for; a schema identifier never
 * holds a `$`, as `toPascalCase` and `toIdentifierPascalCase` drop it), compiled on first use. `wrap` binds the variables
 * around an expression in an immediately called arrow, and `declare` writes them as one `let`
 * ahead of a loop. A pattern is compiled only when a key reaches it, so a pattern the engine
 * rejects still throws only then, as when it was compiled per key.
 *
 * @example
 * ```ts
 * const scope = regexScope()
 * scope.wrap(`keys.every((key)=>${scope.name('^a')}.test(key))`)
 * // '(($re0:globalThis.RegExp|undefined)=>keys.every((key)=>($re0??=new globalThis.RegExp("^a")).test(key)))(undefined)'
 * ```
 */
export function regexScope() {
  const names = new Map<string, string>()
  const name = (pattern: string) => {
    const known = names.get(pattern) ?? `$re${names.size}`
    names.set(pattern, known)
    return `(${known}??=${regexConstructor(pattern)})`
  }
  const variables = () => [...names.values()]
  const wrap = (expression: string) =>
    names.size === 0
      ? expression
      : `((${variables()
          .map((variable) => `${variable}:globalThis.RegExp|undefined`)
          .join(',')})=>${expression})(${variables()
          .map(() => 'undefined')
          .join(',')})`
  const declare = () =>
    names.size === 0
      ? ''
      : `let ${variables()
          .map((variable) => `${variable}:globalThis.RegExp|undefined`)
          .join(',')};`
  return { name, wrap, declare }
}

export type RegexScope = ReturnType<typeof regexScope>

/** `body` over one pattern's variable, the pattern compiled once around it. */
export function withRegex(pattern: string, body: (regex: string) => string) {
  const scope = regexScope()
  return scope.wrap(body(scope.name(pattern)))
}
