import { decodePointerToken, toIdentifierPascalCase } from 'schema-truth'

import { claimName } from '../utils/index.js'

/**
 * Extract the component name from a `$ref`, decoding the JSON Pointer token so the
 * result matches the key under `components.schemas`. Used for component lookup, not
 * variable naming.
 */
export function schemaRefToName(ref: string) {
  const parts = ref.split('/')
  return decodePointerToken(parts.at(-1) ?? '')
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
 * The entries of a kind that is declared as a schema (a parameter, a header, a media type), each
 * with the identifier its declaration is named from: the one `entriesWithIdentifiers` gives,
 * numbered where a schema's constant is the one it would be declared as. The schema `UserParams`
 * is declared as `UserParamsSchema`, so the parameter `User` is `User2ParamsSchema`, with the type
 * `User2Params` (#856). `stem` is what the kind writes between the identifier and `Schema`, and
 * `schemaIdentifiers` the identifiers the schemas are declared by.
 */
export function entriesApartFromSchemas<T>(
  record: { readonly [k: string]: T },
  stem: string,
  schemaIdentifiers: Iterable<string>,
) {
  const schemas = new Set(schemaIdentifiers)
  const entries = entriesWithIdentifiers(record)
  const taken = new Set(entries.map((entry) => entry[2]))
  return entries.map(([key, value, ident]) => {
    if (!schemas.has(`${ident}${stem}`)) return [key, value, ident] as const
    const numbered = numberedApart(ident, stem, schemas, taken)
    taken.add(numbered)
    return [key, value, numbered] as const
  })
}

/** `ident` with the first number after it that no other entry (`taken`) and no schema has. */
function numberedApart(
  ident: string,
  stem: string,
  schemas: ReadonlySet<string>,
  taken: ReadonlySet<string>,
  i = 2,
): string {
  const name = `${ident}${i}`
  return taken.has(name) || schemas.has(`${name}${stem}`)
    ? numberedApart(ident, stem, schemas, taken, i + 1)
    : name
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
  const key = decodePointerToken(name)
  return `${identifiers?.get(key) ?? toIdentifierPascalCase(key)}Schema`
}
