import { ownValue, toIdentifierPascalCase } from 'schema-truth'

import type { Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import { acyclicSchema, acyclicSchemas } from './cycle.js'
import { makeSchemaIdentifiers, schemaRefToName } from './naming.js'
import { pointerTarget } from './reference.js'

/** Keys whose value is a subschema (or a list of them) and keys whose value maps names to subschemas. */
const SUBSCHEMA_KEYS: ReadonlySet<string> = new Set([
  'items',
  'prefixItems',
  'additionalProperties',
  'allOf',
  'anyOf',
  'oneOf',
  'not',
  'if',
  'then',
  'else',
  'contains',
  'propertyNames',
  'unevaluatedItems',
  'unevaluatedProperties',
  'contentSchema',
])

const SUBSCHEMA_MAP_KEYS: ReadonlySet<string> = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
  '$defs',
])

export function isSchema(value: unknown): value is Schema {
  return isRecord(value)
}

/** The subschemas a schema holds directly, in the order its keywords are written. */
export function subschemas(schema: Schema): readonly Schema[] {
  return Object.entries(schema).flatMap(([key, value]): readonly Schema[] => {
    if (SUBSCHEMA_KEYS.has(key)) return [value].flat().filter(isSchema)
    if (SUBSCHEMA_MAP_KEYS.has(key) && isRecord(value)) return Object.values(value).filter(isSchema)
    return []
  })
}

/**
 * Rewrites a schema bottom-up with `rewrite`, following only subschemas (never example or default
 * values), and of those only the ones under a keyword `follows` takes, all of them without it. A
 * boolean schema, which OpenAPI 3.1 takes wherever a schema goes (JSON Schema §4.3.2), holds
 * nothing to rewrite and comes back as it is: rebuilt as an object, `false` became `{}`, which
 * takes any value (#682).
 */
export function mapSchema(
  schema: Schema,
  rewrite: (node: Schema) => Schema,
  follows?: (keyword: string) => boolean,
) {
  if (!isSchema(schema)) return schema
  const map = (value: unknown): unknown =>
    isSchema(value) ? mapSchema(value, rewrite, follows) : value
  const node = Object.fromEntries(
    Object.entries(schema).map(([key, value]) => {
      if (follows?.(key) === false) return [key, value]
      if (SUBSCHEMA_KEYS.has(key)) return [key, Array.isArray(value) ? value.map(map) : map(value)]
      if (SUBSCHEMA_MAP_KEYS.has(key) && isRecord(value)) {
        return [key, Object.fromEntries(Object.entries(value).map(([k, v]) => [k, map(v)]))]
      }
      return [key, value]
    }),
  )
  return rewrite(isSchema(node) ? node : schema)
}

/** The component key a `#/components/schemas/...` reference names; undefined for any other reference. */
export function componentSchemaKey(ref: string) {
  // A deeper pointer (`#/components/schemas/Foo/properties/bar`) names a part of a schema.
  return /^#\/components\/schemas\/[^/]+$/u.test(ref) ? schemaRefToName(ref) : undefined
}

/**
 * Whether `ref` points into a component (`#/components/schemas/Envelope/properties/Pet`): it
 * names a part of one, which nothing declares, and not the component its last token spells.
 */
export function isPointerIntoComponent(ref: string) {
  return /^#\/components\/schemas\/[^/]+\/./u.test(ref)
}

/**
 * The component key a discriminator `mapping` target names: a `#/components/schemas/...`
 * reference, or a bare schema name, which the Discriminator Object also allows.
 */
export function mappingTargetKey(target: string) {
  return target.includes('#') || target.includes('/') ? componentSchemaKey(target) : target
}

/** A keyword's value as a list, or none when the unsanitized document holds something else. */
export function listOf(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : []
}

/**
 * The string values a schema's own `propertyName` property is held to (`const` / `enum`).
 * A component alias (`Eq: { $ref: EqImpl }`), or an `allOf` entry that is one, is followed
 * to the schema it names. `visited` is shared by the whole walk: it stops a cycle of
 * aliases, and a schema reached by a second route gave no value on the first.
 */
function ownDiscriminatorValues(
  schema: Schema,
  propertyName: string,
  schemas: { readonly [k: string]: Schema },
  visited = new Set<Schema>(),
): readonly string[] | undefined {
  if (visited.has(schema)) return undefined
  visited.add(schema)
  // The document is not sanitized yet, so a keyword may hold the wrong kind of value.
  const holders = [schema, ...listOf(schema.allOf)].filter(isSchema)
  // A schema's own `properties` win: a subtype (`allOf: [{ $ref: Pet }, { ... const: cat }]`)
  // narrows the base's values, and a `$ref` beside its own `properties` is narrowed by them.
  for (const holder of holders) {
    const property =
      holder.properties === undefined ? undefined : ownValue(holder.properties, propertyName)
    if (!isSchema(property)) continue
    if (typeof property.const === 'string') return [property.const]
    const values = listOf(property.enum).filter(
      (value): value is string => typeof value === 'string',
    )
    if (values.length > 0) return values
  }
  for (const holder of holders) {
    const key = typeof holder.$ref === 'string' ? componentSchemaKey(holder.$ref) : undefined
    const target = key === undefined ? undefined : ownValue(schemas, key)
    const followed =
      target === undefined
        ? undefined
        : ownDiscriminatorValues(target, propertyName, schemas, visited)
    // An alias is the schema it names. A base an `allOf` extends holds every subtype's values
    // (`Pet.petType: [Cat, Dog]`), so it speaks for this schema only when it allows one.
    if (followed !== undefined && (holder === schema || followed.length === 1)) return followed
  }
  return undefined
}

/**
 * The own values each unmapped member keeps: those no other member, mapping key or
 * fallback name also claims, as schema-truth's `discriminatedMembers` decides (oas-truth also
 * follows a component alias to its values, which schema-truth does not). A member
 * left with none keeps its schema name (`undefined` here), which is then claimed too,
 * unless that name is a mapping key, resolvable here or not (#74, #150).
 */
function distinctOwnValues(
  mappingKeys: readonly string[],
  members: readonly { readonly name: string; readonly own: readonly string[] | undefined }[],
) {
  const takenNames = new Set(mappingKeys)
  const counts = new Map<string, number>()
  for (const value of [...mappingKeys, ...members.flatMap(({ own }) => [...new Set(own)])]) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  const settle = (chosen: readonly (readonly string[] | undefined)[]): typeof chosen => {
    const fallbacks = new Set(
      members.flatMap(({ name }, index) =>
        chosen[index] === undefined && !takenNames.has(name) ? [name] : [],
      ),
    )
    const next = chosen.map((values) => {
      const kept = values?.filter((value) => !fallbacks.has(value)) ?? []
      return kept.length > 0 ? kept : undefined
    })
    return next.every((values, index) => values?.length === chosen[index]?.length)
      ? next
      : settle(next)
  }
  return settle(
    members.map(({ own }) => {
      const kept = own?.filter((value) => counts.get(value) === 1) ?? []
      return kept.length > 0 ? kept : undefined
    }),
  )
}

/**
 * Pins, in a discriminator's mapping, the values a member's own discriminator property is
 * held to (`const` / `enum`) for a member the mapping names nowhere. The specification's
 * implicit value is the schema name, but a document such as OpenAI's `CompoundFilter`,
 * whose member declares `type: { enum: [eq, ne] }`, means those values, and the name
 * could never match (#73). schema-truth reads the same values from `$defs`; oas-truth
 * generates each component on its own, so it writes them into the mapping first.
 */
export function pinOwnDiscriminatorValues(node: Schema, schemas: { readonly [k: string]: Schema }) {
  const { discriminator } = node
  if (!isSchema(discriminator) || typeof discriminator.propertyName !== 'string') return node
  const { propertyName } = discriminator
  const mapping = Object.entries(isRecord(discriminator.mapping) ? discriminator.mapping : {})
  const mapped = new Set(
    mapping.map(([, target]) =>
      typeof target === 'string' ? mappingTargetKey(target) : undefined,
    ),
  )
  const members = [...listOf(node.oneOf), ...listOf(node.anyOf)]
  const unmapped = members.flatMap((member) => {
    if (!isSchema(member) || typeof member.$ref !== 'string') return []
    const ref = member.$ref
    const key = componentSchemaKey(ref)
    if (key === undefined || mapped.has(key)) return []
    const target = ownValue(schemas, key)
    const own =
      target === undefined ? undefined : ownDiscriminatorValues(target, propertyName, schemas)
    return [{ ref, name: key, own }]
  })
  const chosen = distinctOwnValues(
    // A key whose target is not a string is no mapping entry, as schema-truth reads it.
    mapping.flatMap(([value, target]) => (typeof target === 'string' ? [value] : [])),
    unmapped,
  )
  const pinned = unmapped.flatMap(({ ref }, index) =>
    (chosen[index] ?? []).map((value) => [value, ref] as const),
  )
  if (pinned.length === 0) return node
  return {
    ...node,
    discriminator: { ...discriminator, mapping: Object.fromEntries([...mapping, ...pinned]) },
  }
}

const identifierMaps = new WeakMap<object, ReadonlyMap<string, string>>()

/**
 * The collision map `components.schemas` declarations are named by, built once per
 * `schemas` object: every inline schema of a document reads the same one.
 */
export function schemaIdentifiersOf(schemas: { readonly [k: string]: Schema }) {
  const cached = identifierMaps.get(schemas)
  if (cached !== undefined) return cached
  const built: ReadonlyMap<string, string> = makeSchemaIdentifiers(schemas)
  identifierMaps.set(schemas, built)
  return built
}

/**
 * A schema without the `definitions` and `$defs` it carries. They hold schemas for a `$ref`
 * to name and say nothing of the value themselves (JSON Schema Core §8.2.4). Left in, a
 * library generator declared each one beside the schema, and what came back was statements
 * where one expression was asked for: `export const AccountSchema=type _AccountSchema = …`
 * (#214).
 */
export function withoutDefinitions(schema: Schema) {
  if (!('definitions' in schema) && !('$defs' in schema)) return schema
  const kept = Object.fromEntries(
    Object.entries(schema).filter(([key]) => key !== 'definitions' && key !== '$defs'),
  )
  return isSchema(kept) ? kept : schema
}

/**
 * `schema` with each `$ref` that points into a component read as the part it points at in
 * `schemas`, as if the document wrote the part there (#681). A value beside the reference
 * applies with the part, as one beside a component's reference does. A pointer that names no
 * schema object stays as it is, and so does one met again inside the part it points at,
 * which only a declaration of its own could write: the library reads either as any value. With
 * its pointers read, nothing reads the definitions a schema carries, and they are left out.
 */
function withPointersRead(schema: Schema, schemas: { readonly [k: string]: Schema }) {
  const read = (node: Schema, following: ReadonlySet<string>): Schema =>
    mapSchema(node, (mapped) => {
      const each = withoutDefinitions(mapped)
      const ref = each.$ref
      if (typeof ref !== 'string' || !isPointerIntoComponent(ref) || following.has(ref)) {
        return each
      }
      const part = pointerTarget({ components: { schemas } }, ref)
      if (!isSchema(part)) return each
      const { $ref: _ref, ...beside } = each
      const held = read(part, new Set([...following, ref]))
      if (Object.keys(beside).length === 0) return held
      return { ...beside, allOf: [held, ...listOf(beside.allOf).filter(isSchema)] }
    })
  return read(schema, new Set())
}

const readSchemaMaps = new WeakMap<object, { readonly [k: string]: Schema }>()

/**
 * `components.schemas` as every builder reads them: a recursion the document holds as an
 * object written as a reference ({@link acyclicSchemas}), and each pointer into a component
 * read as the part it points at, so a declaration and its dependencies follow the part and
 * not the component its last token spells (#681). Built once for a `schemas` object.
 */
export function readSchemas(schemas: { readonly [k: string]: Schema }) {
  const known = readSchemaMaps.get(schemas)
  if (known !== undefined) return known
  const held = acyclicSchemas(schemas)
  const read = Object.fromEntries(
    Object.entries(held).map(([name, schema]) => [name, withPointersRead(schema, held)]),
  )
  readSchemaMaps.set(schemas, read)
  return read
}

/** An inline schema as every builder reads it: as {@link readSchemas} reads a component. */
export function readSchema(schema: Schema, schemas: { readonly [k: string]: Schema } | undefined) {
  const held = acyclicSchema(schema, schemas)
  return withPointersRead(held, schemas === undefined ? {} : acyclicSchemas(schemas))
}

/**
 * An inline schema prepared as `components.schemas` declarations are: each discriminator's
 * unmapped members pinned to their own values (#109), and each `$ref` and mapping target
 * renamed by a collision (`foo-bar` and `FooBar` declared as `FooBarSchema` /
 * `FooBar2Schema`), so a discriminator reads the same wherever it is written.
 */
export function prepareInlineSchema(
  schema: Schema,
  schemas: { readonly [k: string]: Schema } | undefined,
  identifiers?: ReadonlyMap<string, string>,
) {
  // A recursion the document holds as an object is a reference from here on, and a pointer
  // into a component is the part it points at.
  const inline = readSchema(schema, schemas)
  const names = identifiers ?? (schemas === undefined ? undefined : schemaIdentifiersOf(schemas))
  if (names === undefined) return inline
  const held = schemas === undefined ? undefined : readSchemas(schemas)
  // Pinning reads the members' schemas; the rename needs only the map.
  const pinned =
    held === undefined
      ? inline
      : mapSchema(inline, (node) =>
          pinRenamedMemberValues(pinOwnDiscriminatorValues(node, held), names),
        )
  return mapSchema(pinned, (node) => rewriteCollisionRef(node, names))
}

/**
 * Whether a schema takes its wire text as it is, so the component's own declaration reads a
 * parameter as well as a wire reader would: a string, a `const` or `enum` of strings, or a
 * reference or combinator of such schemas. A reference already being followed, or one to
 * nothing in `schemas`, is not known to.
 */
function isWireText(
  schema: Schema,
  schemas: { readonly [k: string]: Schema },
  following: ReadonlySet<string>,
): boolean {
  const key = typeof schema.$ref === 'string' ? componentSchemaKey(schema.$ref) : undefined
  if (schema.$ref !== undefined) {
    const target = key === undefined || following.has(key) ? undefined : ownSchema(schemas, key)
    return (
      key !== undefined &&
      target !== undefined &&
      isWireText(target, schemas, new Set([...following, key]))
    )
  }
  const members = [schema.allOf, schema.anyOf, schema.oneOf].flatMap((list) =>
    listOf(list).filter(isSchema),
  )
  if (members.length > 0) return members.every((member) => isWireText(member, schemas, following))
  if (schema.const !== undefined) return typeof schema.const === 'string'
  if (schema.enum !== undefined) return schema.enum.every((member) => typeof member === 'string')
  return schema.type === 'string' && schema.nullable !== true
}

/** The schema `schemas` holds under `key` itself: never a name it inherits. */
export function ownSchema(schemas: { readonly [k: string]: Schema }, key: string) {
  const schema: unknown = ownValue(schemas, key)
  return isSchema(schema) ? schema : undefined
}

/**
 * A parameter schema read off the string wire, with each `$ref` to a component replaced by
 * the component's schema (#408). A reference is the schema it names (JSON Schema Core
 * 2020-12 §8.2.3.1), and a parameter's value is text, so `{ $ref: Count }` reads `?count=5`
 * as an inline `{ type: 'integer' }` does. The component's own declaration is emitted for a
 * JSON value and would check the text against it. Keywords beside the reference stay beside
 * an `allOf` of the component. Left as a reference: a component that takes its text as it is
 * (a string or a string enum, which its declaration reads as well), a reference already being
 * followed (a recursive component), and anything in a schema that holds a `discriminator`,
 * whose mapping names its members by reference.
 */
export function inlineWireReferences(
  schema: Schema,
  schemas: { readonly [k: string]: Schema } | undefined,
) {
  if (schemas === undefined) return schema
  // A recursion the document holds as an object is a reference from here on, and a pointer
  // into a component is the part it points at.
  const own = readSchema(schema, schemas)
  const named = readSchemas(schemas)
  const state = { hasDiscriminator: false }
  const inline = (node: Schema, following: ReadonlySet<string>): Schema =>
    mapSchema(node, (each) => {
      if (each.discriminator !== undefined) state.hasDiscriminator = true
      const key = typeof each.$ref === 'string' ? componentSchemaKey(each.$ref) : undefined
      const target = key === undefined || following.has(key) ? undefined : ownSchema(named, key)
      if (key === undefined || target === undefined) return each
      if (isWireText(target, named, new Set([key]))) return each
      const { $ref: _ref, ...beside } = each
      const held = inline(target, new Set([...following, key]))
      if (Object.keys(beside).length === 0) return held
      return { ...beside, allOf: [held, ...listOf(beside.allOf).filter(isSchema)] }
    })
  const inlined = inline(own, new Set())
  return state.hasDiscriminator ? own : inlined
}

const referenceDefinitionMaps = new WeakMap<object, { readonly [name: string]: Schema }>()

/**
 * `components.schemas` as the definitions a `$ref` in a prepared schema names: each under
 * the name its reference is written with (a collision rename included), with its own
 * references rewritten the same way. schema-truth reads a value written beside a `$ref`
 * against them, so a `default` the referenced schema does not take is left out (#216).
 * Built once for a `schemas` object.
 */
function referenceDefinitions(
  schemas: { readonly [k: string]: Schema } | undefined,
  identifiers?: ReadonlyMap<string, string>,
) {
  if (schemas === undefined) return undefined
  const known = referenceDefinitionMaps.get(schemas)
  if (known !== undefined) return known
  const names = identifiers ?? schemaIdentifiersOf(schemas)
  const built = Object.fromEntries(
    Object.entries(readSchemas(schemas)).map(([name, schema]) => [
      renamedIdentifier(name, names) ?? name,
      mapSchema(schema, (node) => rewriteCollisionRef(node, names)),
    ]),
  )
  referenceDefinitionMaps.set(schemas, built)
  return built
}

/** {@link referenceDefinitions} as the option an adapter takes, or nothing to spread. */
export function definitionsOption(
  schemas: { readonly [k: string]: Schema } | undefined,
  identifiers?: ReadonlyMap<string, string>,
) {
  const definitions = referenceDefinitions(schemas, identifiers)
  return definitions === undefined ? {} : { definitions }
}

/** The node's own `$ref` and its discriminator mapping targets renamed by a collision. */
export function rewriteCollisionRef(
  node: Schema,
  identifiers: ReadonlyMap<string, string>,
): Schema {
  return rewriteRef(rewriteMappingTargets(node, identifiers), identifiers)
}

/** The node's own `$ref` renamed by a collision; its mapping is left as it is. */
export function rewriteRef(node: Schema, identifiers: ReadonlyMap<string, string>): Schema {
  const key = typeof node.$ref === 'string' ? componentSchemaKey(node.$ref) : undefined
  if (key === undefined) return node
  const ident = renamedIdentifier(key, identifiers)
  return ident === undefined ? node : { ...node, $ref: `#/components/schemas/${ident}` }
}

/** The identifier a component key was renamed to by a collision, or undefined when it kept its own. */
function renamedIdentifier(key: string, identifiers: ReadonlyMap<string, string>) {
  const ident = identifiers.get(key)
  return ident === undefined || ident === toIdentifierPascalCase(key) ? undefined : ident
}

/**
 * The discriminator `mapping` targets follow a collision rename as the members' `$ref`s do,
 * so a target still names the schema its key meant (a bare name included).
 */
export function rewriteMappingTargets(
  node: Schema,
  identifiers: ReadonlyMap<string, string>,
): Schema {
  const { discriminator } = node
  if (!isSchema(discriminator) || !isRecord(discriminator.mapping)) return node
  const entries = Object.entries(discriminator.mapping)
  const renamed = entries.map(([value, target]) => {
    const key = typeof target === 'string' ? mappingTargetKey(target) : undefined
    const ident = key === undefined ? undefined : renamedIdentifier(key, identifiers)
    return [value, ident === undefined ? target : `#/components/schemas/${ident}`] as const
  })
  if (renamed.every(([, target], index) => target === entries[index]?.[1])) return node
  return { ...node, discriminator: { ...discriminator, mapping: Object.fromEntries(renamed) } }
}

/**
 * Pins the schema key as the discriminator value of an unmapped member whose identifier a
 * collision renamed: its implicit value is the schema name, but once its `$ref` names the
 * suffixed identifier (`FooBar2`), that is what a generator would read. Runs before the
 * rename, so the pinned target is the member's own `$ref`, renamed with the rest.
 */
export function pinRenamedMemberValues(node: Schema, identifiers: ReadonlyMap<string, string>) {
  const { discriminator } = node
  if (!isSchema(discriminator) || typeof discriminator.propertyName !== 'string') return node
  const mapping = Object.entries(isRecord(discriminator.mapping) ? discriminator.mapping : {})
  const mapped = new Set(
    mapping.map(([, target]) =>
      typeof target === 'string' ? mappingTargetKey(target) : undefined,
    ),
  )
  // A mapping key is another schema's value, resolvable here or not, so a renamed member
  // whose name spells it has no value of its own (#74, #150).
  const taken = new Set(
    mapping.flatMap(([value, target]) => (typeof target === 'string' ? [value] : [])),
  )
  const renamedKey = (member: unknown) => {
    if (!isSchema(member) || typeof member.$ref !== 'string') return undefined
    const key = componentSchemaKey(member.$ref)
    if (key === undefined || mapped.has(key)) return undefined
    return renamedIdentifier(key, identifiers) === undefined ? undefined : key
  }
  const pinned = [...listOf(node.oneOf), ...listOf(node.anyOf)].flatMap((member) => {
    const key = renamedKey(member)
    return key === undefined || taken.has(key) || !isSchema(member)
      ? []
      : [[key, member.$ref] as const]
  })
  // Wrapped in `allOf`, it is no `$ref` the discriminator can read a value from.
  const unconstrained = (members: unknown): readonly unknown[] =>
    listOf(members).map((member: unknown) => {
      const key = renamedKey(member)
      return key !== undefined && taken.has(key) ? { allOf: [member] } : member
    })
  const oneOf = unconstrained(node.oneOf)
  const anyOf = unconstrained(node.anyOf)
  const isWrapped =
    listOf(oneOf).some((member, index) => member !== listOf(node.oneOf)[index]) ||
    listOf(anyOf).some((member, index) => member !== listOf(node.anyOf)[index])
  if (pinned.length === 0 && !isWrapped) return node
  const entries: [string, unknown][] = Object.entries(node)
  if (Array.isArray(node.oneOf)) entries.push(['oneOf', oneOf])
  if (Array.isArray(node.anyOf)) entries.push(['anyOf', anyOf])
  entries.push([
    'discriminator',
    { ...discriminator, mapping: Object.fromEntries([...mapping, ...pinned]) },
  ])
  const next: unknown = Object.fromEntries(entries)
  return isSchema(next) ? next : node
}
