/**
 * Identifier rewriting on generated source without a parser. The scanner reads the source as
 * JavaScript tokens only as far as it must to tell a reference from text that merely looks
 * like one: a quoted string or template literal (a description, a `Type.Ref('X')` key), a
 * regular expression literal (a `pattern`, whose quote or name is not code, #646), a comment,
 * a property name after `.`, and an object key before `:` (a property named like a schema).
 * The schemas builder only applies this to libraries whose cycle form is a lazy wrapper (Zod,
 * Valibot, Effect), where a schema name appears as an identifier.
 */

/**
 * The words after which a `/` begins a regular expression literal rather than a division,
 * as after a punctuator: each is followed by an expression.
 */
const WORDS_BEFORE_EXPRESSION: ReadonlySet<string> = new Set([
  'await',
  'case',
  'delete',
  'do',
  'else',
  'in',
  'instanceof',
  'new',
  'of',
  'return',
  'throw',
  'typeof',
  'void',
  'yield',
])

/** The last token read: what a `/`, an identifier or a key reads its role from. */
type Previous = {
  readonly kind: 'start' | 'punctuator' | 'word' | 'literal'
  readonly text: string
}

/** The code point at `index`, whole: an identifier may hold one outside the BMP. */
function codePointAt(source: string, index: number) {
  const point = source.codePointAt(index)
  return point === undefined ? '' : String.fromCodePoint(point)
}

function isIdentStart(ch: string) {
  return /^[\p{ID_Start}$_]$/u.test(ch)
}

function isIdentPart(ch: string) {
  return /^[\p{ID_Continue}$\u200C\u200D]$/u.test(ch)
}

function isDigit(ch: string) {
  return /^[0-9]$/u.test(ch)
}

function isWhitespace(ch: string) {
  return /^\s$/u.test(ch)
}

function readQuoted(source: string, start: number) {
  const quote = source[start] ?? ''
  let i = start + 1
  while (i < source.length) {
    const ch = source[i]
    if (ch === '\\') {
      i += 2
      continue
    }
    if (ch === quote) return i + 1
    i += 1
  }
  return source.length
}

/** The end of the identifier, or of the number's digits, letters and dots, at `start`. */
function readWord(source: string, start: number, isPart: (ch: string) => boolean) {
  let i = start
  while (i < source.length) {
    const ch = codePointAt(source, i)
    if (!isPart(ch)) return i
    i += ch.length
  }
  return i
}

/** The end of the comment at `start`: a line comment ends before its line break. */
function commentEnd(source: string, start: number) {
  if (source[start + 1] === '/') {
    const lineEnd = source.slice(start).search(/[\n\r\u2028\u2029]/u)
    return lineEnd === -1 ? source.length : start + lineEnd
  }
  const close = source.indexOf('*/', start + 2)
  return close === -1 ? source.length : close + 2
}

/**
 * The end of the regular expression literal at `start`, with its flags: a `/` inside a
 * character class or after a backslash does not close it. `undefined` when no `/` closes it
 * on its line, which no literal does.
 */
function regexEnd(source: string, start: number) {
  let i = start + 1
  let isInClass = false
  while (i < source.length) {
    const ch = source[i] ?? ''
    if (/^[\n\r\u2028\u2029]$/u.test(ch)) return undefined
    if (ch === '\\') {
      i += 2
      continue
    }
    if (ch === '/' && !isInClass) return readWord(source, i + 1, isIdentPart)
    if (ch === '[') {
      isInClass = true
    } else if (ch === ']') {
      isInClass = false
    }
    i += 1
  }
  return undefined
}

/**
 * Whether a `/` after each kind of token begins a regular expression literal: after a value
 * (a name, a literal, or a closing bracket) it divides, and anywhere else an expression
 * begins there.
 */
const STARTS_REGEX_AFTER: { readonly [K in Previous['kind']]: (text: string) => boolean } = {
  start: () => true,
  literal: () => false,
  word: (text) => WORDS_BEFORE_EXPRESSION.has(text),
  punctuator: (text) => text !== ')' && text !== ']' && text !== '}',
}

function startsRegex(previous: Previous) {
  return STARTS_REGEX_AFTER[previous.kind](previous.text)
}

/** The first character after `start` that is not whitespace. */
function nextSignificant(source: string, start: number) {
  let i = start
  while (i < source.length && isWhitespace(source[i] ?? '')) i += 1
  return { ch: source[i] ?? '', next: source[i + 1] ?? '' }
}

/**
 * Whether the identifier read after `previous`, before `end`, names something other than a
 * value: a property after `.` (not a spread `...`), or an object key, written after `{` or
 * `,` and before a `:`.
 */
function isPropertyName(source: string, end: number, previous: Previous) {
  if (previous.kind !== 'punctuator') return false
  if (previous.text === '.') return true
  if (previous.text !== '{' && previous.text !== ',') return false
  const after = nextSignificant(source, end)
  return after.ch === ':' && after.next !== ':'
}

/** Rewrites every reference to a name in `names` with `wrap(name)`, leaving the rest intact. */
export function wrapReferences(
  expr: string,
  names: ReadonlySet<string>,
  wrap: (name: string) => string,
) {
  if (names.size === 0) return expr
  let result = ''
  let i = 0
  let previous: Previous = { kind: 'start', text: '' }
  while (i < expr.length) {
    const ch = codePointAt(expr, i)
    const next = expr[i + 1] ?? ''
    const start = i
    if (isWhitespace(ch)) {
      result += ch
      i += ch.length
      continue
    }
    if (ch === '/' && (next === '/' || next === '*')) {
      i = commentEnd(expr, i)
      result += expr.slice(start, i)
      continue
    }
    const regexClose = ch === '/' && startsRegex(previous) ? regexEnd(expr, i) : undefined
    if (regexClose !== undefined) {
      i = regexClose
      result += expr.slice(start, i)
      previous = { kind: 'literal', text: '' }
      continue
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      i = readQuoted(expr, i)
      result += expr.slice(start, i)
      previous = { kind: 'literal', text: '' }
      continue
    }
    if (isDigit(ch) || (ch === '.' && isDigit(next))) {
      i = readWord(expr, i + 1, (part) => isIdentPart(part) || part === '.')
      result += expr.slice(start, i)
      previous = { kind: 'literal', text: '' }
      continue
    }
    if (isIdentStart(ch)) {
      i = readWord(expr, i + ch.length, isIdentPart)
      const ident = expr.slice(start, i)
      const isReference = names.has(ident) && !isPropertyName(expr, i, previous)
      result += isReference ? wrap(ident) : ident
      previous = { kind: 'word', text: ident }
      continue
    }
    const punctuator = expr.startsWith('...', i) ? '...' : ch
    result += punctuator
    i += punctuator.length
    previous = { kind: 'punctuator', text: punctuator }
  }
  return result
}
