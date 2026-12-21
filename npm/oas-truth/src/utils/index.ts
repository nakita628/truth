export function toPascalCase(text: string) {
  return text
    .replaceAll(/[^a-zA-Z0-9]+(.)/gu, (_, letter: string) => letter.toUpperCase())
    .replace(/^(.)/u, (_, letter: string) => letter.toUpperCase())
}

/**
 * Decode percent-encoding, falling back to the raw input on malformed sequences
 * (e.g. `%ZZ`, a lone `%`) so a single bad `$ref` never throws and aborts the
 * whole generation run.
 */
export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * Convert a name to a valid PascalCase TypeScript identifier. Mirrors
 * schema-truth's `toIdentifierPascalCase` so reference identifiers match
 * the component declaration names it emits. Non-ASCII names are encoded
 * injectively so distinct names never collide.
 */
export function toIdentifierPascalCase(name: string) {
  // Non-ASCII characters are written as `u<hex codepoint>` so they survive the split below
  // instead of collapsing every non-ASCII name to the same value. Code points are the unit
  // being encoded (`codePointAt`), not grapheme clusters.
  // oxlint-disable-next-line typescript/no-misused-spread -- code-point iteration is intended
  const encoded = [...name]
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0
      return cp > 0x7f ? `u${cp.toString(16)}` : ch
    })
    .join('')
  const parts = encoded.split(/[^a-zA-Z0-9]+/u).filter(Boolean)
  if (parts.length === 0) return 'Schema'
  const result = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
  if (/^[0-9]/u.test(result)) {
    const prefixed = `_${result}`
    return prefixed.replace(
      /([0-9])([a-z])/u,
      (_, digit, letter: string) => `${digit}${letter.toUpperCase()}`,
    )
  }
  return result
}

/**
 * `name`, or the first of `name2`, `name3`, … not in `used`.
 */
export function claimName(name: string, used: ReadonlySet<string>, i = 2): string {
  if (!used.has(name)) return name
  return used.has(`${name}${i}`) ? claimName(name, used, i + 1) : `${name}${i}`
}

/** Lowercase the first character for a split-file name (`User` → `user`). */
export function declarationFileName(ident: string) {
  return `${ident.charAt(0).toLowerCase()}${ident.slice(1)}`
}

/**
 * Encode a property key for object-literal output: bare identifiers stay
 * unquoted, everything else is JSON-encoded so hyphenated/reserved/numeric
 * keys (e.g. `X-Request-ID`) emit as valid TypeScript.
 */
export function makeSafeKey(key: string) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/u.test(key) ? key : JSON.stringify(key)
}

/** Narrow an unknown value to a plain object (excludes arrays and null). */
export function isRecord(v: unknown): v is { readonly [k: string]: unknown } {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}
