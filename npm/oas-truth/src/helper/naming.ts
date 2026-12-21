import { safeDecode, toIdentifierPascalCase } from 'schema-truth'

import { claimName } from '../utils/index.js'

/**
 * Extract the component name from a `$ref`, decoding percent-encoding so the
 * result matches the (decoded) key under `components.schemas`. Pure-ASCII refs
 * are returned unchanged. Used for component lookup, not variable naming.
 */
export function schemaRefToName(ref: string) {
  const parts = ref.split('/')
  return safeDecode(parts.at(-1) ?? '')
}

/**
 * `toIdentifierPascalCase` folds `user` and `User` into one identifier; later
 * colliders get a numeric suffix so no declaration is lost. The map is
 * `OpenAPI key → identifier` (`user` → `User`, `User` → `User2`). Every component kind names
 * its declarations from this map over its own keys, so a reference to `#/components/<kind>/<key>`
 * is named by passing that kind's record here.
 */
export function makeSchemaIdentifiers(schemas: { readonly [k: string]: unknown }) {
  const used = new Set<string>()
  return Object.keys(schemas).reduce((acc, key) => {
    const ident = claimName(toIdentifierPascalCase(key), used)
    used.add(ident)
    return acc.set(key, ident)
  }, new Map<string, string>())
}

/**
 * The entries of one component kind, each with the identifier its declaration is named from.
 * Keys that read as one identifier are kept apart the way `makeSchemaIdentifiers` keeps two
 * schemas apart (`id` → `Id`, `Id` → `Id2`), so no kind declares a name twice.
 */
export function entriesWithIdentifiers<T>(record: { readonly [k: string]: T }) {
  const identifiers = makeSchemaIdentifiers(record)
  return Object.entries(record).map(
    ([key, value]) => [key, value, identifiers.get(key) ?? toIdentifierPascalCase(key)] as const,
  )
}

/**
 * Resolve a `#/components/schemas/...` `$ref` to its generated schema variable
 * identifier (`UserSchema`), or `undefined` when the ref does not point at a
 * component schema. Shared by ref-resolver and schema-replacements. Pass the
 * collision map from `makeSchemaIdentifiers` so a later collider resolves to
 * the suffixed name (`User` → `User2Schema`).
 */
export function makeSchemaVarName(ref: string, identifiers?: ReadonlyMap<string, string>) {
  // A pointer into a component (`#/components/schemas/Envelope/properties/Pet`) names a part
  // of it, which has no variable (#681).
  const match = /^#\/components\/schemas\/([^/]+)$/u.exec(ref)
  const name = match?.[1]
  if (name === undefined) return undefined
  const key = safeDecode(name)
  return `${identifiers?.get(key) ?? toIdentifierPascalCase(key)}Schema`
}
