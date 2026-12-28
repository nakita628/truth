import type { JSONSchema } from '../parser/index.js'
import { ownValue } from '../utils/index.js'
import { definitionRef } from './definition-ref.js'
import { encodePointerToken } from './pointer.js'

type Definitions = { readonly [name: string]: JSONSchema }

/** A definition's own shape: the definition without the union that lists its subtypes. */
function baseOf(schema: JSONSchema) {
  const { oneOf: _oneOf, anyOf: _anyOf, discriminator: _discriminator, ...base } = schema
  return base
}

/**
 * Break the cycle of a polymorphic base: a definition whose `oneOf` / `anyOf` lists its
 * subtypes while each subtype extends it through `allOf: [{ $ref: base }, ...]` (the
 * OpenAPI discriminator inheritance pattern). Read literally the base is a union of its
 * subtypes and each subtype contains the base, which loops forever.
 *
 * In a subtype's `allOf` the base stands for its own shape only, so that member is
 * pointed at a new `<Base>Base` definition holding the base without its union. The base
 * itself stays the union of its subtypes.
 *
 * Returns `definitions` unchanged when no definition has that shape.
 */
export function separatePolymorphicBases(definitions: Definitions) {
  const result: { [name: string]: JSONSchema } = { ...definitions }
  let changed = false
  for (const [name, schema] of Object.entries(definitions)) {
    const members = schema.oneOf ?? schema.anyOf
    if (members === undefined || members.length === 0) continue
    const subtypes = members.flatMap((member) => {
      const parts = member.$ref === undefined ? undefined : definitionRef(member.$ref)
      return parts === undefined ? [] : [parts.name]
    })
    const extending = subtypes.filter((subtype) =>
      ownValue(definitions, subtype)?.allOf?.some(
        (member) => member.$ref !== undefined && definitionRef(member.$ref)?.name === name,
      ),
    )
    if (extending.length === 0) continue
    changed = true
    const baseName = unusedName(`${name}Base`, result)
    result[baseName] = baseOf(schema)
    for (const subtype of extending) {
      const subtypeSchema = result[subtype]
      if (subtypeSchema?.allOf === undefined) continue
      result[subtype] = {
        ...subtypeSchema,
        // oxlint-disable-next-line oxc/no-map-spread -- a member is the document's own object, so the one that names the base is copied, never written to
        allOf: subtypeSchema.allOf.map((member) => {
          const parts = member.$ref === undefined ? undefined : definitionRef(member.$ref)
          return parts?.name === name
            ? { ...member, $ref: `${parts.prefix}${encodePointerToken(baseName)}` }
            : member
        }),
      }
    }
  }
  return changed ? result : definitions
}

function unusedName(name: string, taken: Definitions) {
  if (!Object.hasOwn(taken, name)) return name
  let index = 2
  while (Object.hasOwn(taken, `${name}${index}`)) index += 1
  return `${name}${index}`
}

/**
 * A document with {@link separatePolymorphicBases} applied to its `$defs` and
 * `definitions`; the document itself when neither changes.
 */
export function withPolymorphicBases(schema: JSONSchema) {
  const $defs = schema.$defs === undefined ? undefined : separatePolymorphicBases(schema.$defs)
  const definitions =
    schema.definitions === undefined ? undefined : separatePolymorphicBases(schema.definitions)
  if ($defs === schema.$defs && definitions === schema.definitions) return schema
  return {
    ...schema,
    ...($defs !== undefined && { $defs }),
    ...(definitions !== undefined && { definitions }),
  }
}
