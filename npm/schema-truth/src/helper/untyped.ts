import { hasCombinator } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'

/** The keywords that apply to a value of one type only, by that type. */
export const TYPED_KEYWORDS = {
  array: [
    'items',
    'prefixItems',
    'additionalItems',
    'unevaluatedItems',
    'contains',
    'minContains',
    'maxContains',
    'minItems',
    'maxItems',
    'uniqueItems',
  ],
  string: ['minLength', 'maxLength', 'pattern'],
  number: ['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf'],
} as const

/** The type a group of keywords applies to. */
export type UntypedKind = keyof typeof TYPED_KEYWORDS

/** One check of an untyped node: the keywords of one type, on a schema of that type. */
export type UntypedCheck = { readonly kind: UntypedKind; readonly schema: JSONSchema }

/**
 * The checks of a node that has array, string or numeric keywords and no `type`.
 *
 * JSON Schema applies `minItems` to an array, `minLength` to a string and `minimum` to a
 * number, and lets a value of any other type through (Validation 2020-12 §6.2 to §6.4).
 * Such a node used to be read as "any value", so `{ minItems: 1 }` took an empty list
 * (#465). Each check holds the keywords of one type, with their `x-<keyword>-message`, on a
 * schema of that type: the caller tests a value of that type against it and passes any
 * other. The keywords of an object, a conditional among them, are read beside these (#737).
 * A node with a combinator, a `$ref`, `const`, `enum` or `properties` is read elsewhere and
 * has none.
 */
export function untypedChecks(schema: JSONSchema): readonly UntypedCheck[] {
  if (
    schema.type !== undefined ||
    schema.$ref !== undefined ||
    schema.const !== undefined ||
    schema.enum !== undefined ||
    schema.properties !== undefined ||
    hasCombinator(schema)
  ) {
    return []
  }
  const entries = Object.entries(schema)
  return (['array', 'string', 'number'] as const).flatMap((kind) => {
    const keywords: readonly string[] = TYPED_KEYWORDS[kind]
    const own = entries.filter(([key]) => keywords.includes(key))
    if (own.length === 0) return []
    const messages = entries.filter(([key]) => {
      const keyword = /^x-(.+)-message$/u.exec(key)?.[1]
      return keyword !== undefined && keywords.includes(keyword)
    })
    return [{ kind, schema: { ...Object.fromEntries([...own, ...messages]), type: kind } }]
  })
}

/** The test that `param` is not a value of `kind`, as JavaScript source. */
export function untypedGuard(kind: UntypedKind, param: string) {
  return kind === 'array' ? `!globalThis.Array.isArray(${param})` : `typeof ${param}!=='${kind}'`
}
