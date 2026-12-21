export function toPascalCase(text: string) {
  return text
    .replaceAll(/[^a-zA-Z0-9]+(.)/gu, (_, letter: string) => letter.toUpperCase())
    .replace(/^(.)/u, (_, letter: string) => letter.toUpperCase())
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

/** Narrow an unknown value to a plain object (excludes arrays and null). */
export function isRecord(v: unknown): v is { readonly [k: string]: unknown } {
  return v !== null && typeof v === 'object' && !Array.isArray(v)
}
