import {
  isDefaultOnlyMember,
  isNullTypeMember,
  isSchemaList,
  isNullable,
  isSchemaObject,
} from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { coerceDefault, definitionOf } from '../utils/index.js'

/** Named schemas a `default` beside a `$ref` is reconciled against. */
export type SchemaDefinitions = { readonly [name: string]: JSONSchema }

/** `definitions` and `$defs` read as one map, `$defs` winning on a shared name. */
export function collectDefinitions(schema: JSONSchema) {
  return { ...schema.definitions, ...schema.$defs }
}

/**
 * The schema every array element is validated against: `items` itself. `undefined` for a
 * boolean `items`, or none.
 *
 * A document never reaches a generator with an `items` list: `sanitizeSchema` writes it as
 * `prefixItems`, read position by position (#297). A node handed to an emitter directly
 * may still hold one, and its first member stands for all.
 */
export function itemsSchemaOf(items: JSONSchema['items']) {
  if (isSchemaObject(items)) return items
  if (isSchemaList(items)) return items[0]
  return undefined
}

/**
 * What every element of an array without `prefixItems` meets, and the message an element
 * that fails it reports:
 *
 * - `items`, a schema or a boolean: it evaluates every element (Core 2020-12 §10.3.1.2), so
 *   `false` takes no element and `true` any.
 * - Without it, `unevaluatedItems`, which holds the elements nothing else evaluates (§11.2).
 *   `contains` evaluates the elements it matches, so beside it an element meets `contains`
 *   or `unevaluatedItems`.
 *
 * The schema is `undefined` for any element. Every generator but ArkType read the element as
 * `items` alone, so `{ type: 'array', unevaluatedItems: { required: ['sku'] } }` and
 * `{ type: 'array', items: false }` took `[1]` (#640).
 */
export function arrayElementOf(schema: JSONSchema): {
  readonly schema: JSONSchema | false | undefined
  readonly message: string | undefined
} {
  const { items, unevaluatedItems: rest, contains } = schema
  if (items !== undefined) {
    return {
      schema: items === false ? false : itemsSchemaOf(items),
      message: schema['x-items-message'],
    }
  }
  if (rest === undefined || rest === true) {
    return { schema: undefined, message: schema['x-items-message'] }
  }
  const element =
    contains === undefined ? rest : rest === false ? contains : { anyOf: [contains, rest] }
  return { schema: element, message: schema['x-unevaluatedItems-message'] }
}

/**
 * The node an enum emitter reads: without the `null` among its values when the nullability
 * wrapper adds `null` already (`type: ['string', 'null'], enum: ['a', null]`), so the value is
 * not listed twice. An enum of nothing but `null` keeps it.
 */
export function enumWithoutWrappedNull(schema: JSONSchema) {
  if (schema.enum === undefined || !isNullable(schema)) return schema
  const values = schema.enum.filter((value) => value !== null)
  return values.length === 0 || values.length === schema.enum.length
    ? schema
    : { ...schema, enum: values }
}

/**
 * The example values of a node: `examples` as given, or the single OpenAPI `example`
 * lifted into a list. `undefined` when the node carries neither.
 */
export function examplesOf(schema: JSONSchema) {
  if (schema.examples !== undefined) return schema.examples
  return schema.example === undefined ? undefined : [schema.example]
}

/**
 * Whether a node carries a `default` the generators keep, so a property holding it may be
 * left out of the input.
 */
function hasKeptDefault(schema: JSONSchema, definitions?: SchemaDefinitions) {
  return schema.default !== undefined && coerceDefault(schema, schema.default, definitions).keep
}

/**
 * Whether a node's own emitter already makes it optional with a default: a kept `default`,
 * or an `allOf` member that only carries one. An object wrapping such a property again
 * would hide the default behind the outer wrapper.
 */
export function isOptionalByDefault(schema: JSONSchema, definitions?: SchemaDefinitions) {
  return hasKeptDefault(schema, definitions) || schema.allOf?.some(isDefaultOnlyMember) === true
}

/**
 * {@link isOptionalByDefault} for an emitter that wraps an `allOf` member's default as the
 * node's own (Valibot, #412): a member that only carries a `default` stands for the node's
 * `default`, which it wins over. The default counts only when it is kept, read against the
 * node as that emitter wraps it: nullable when a `{ type: 'null' }` member says so. A dropped
 * one leaves the node to its object's optional wrapper.
 */
/**
 * The `x-required-message` of a property, or of the definition its `$ref` names, or of the
 * first member of its `allOf` that has one: OpenAPI 3.0 writes a `$ref` with a `description`
 * beside it as `allOf: [{ $ref }]`, and a missing key fails every member.
 */
export function requiredMessageOf(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  seen: ReadonlySet<string> = new Set(),
): string | undefined {
  const message = schema['x-required-message']
  if (message !== undefined && message !== '') return message
  const ref = schema.$ref
  const target = ref === undefined || seen.has(ref) ? undefined : definitionOf(ref, definitions)
  const following = ref === undefined ? seen : new Set([...seen, ref])
  const own = target === undefined ? undefined : requiredMessageOf(target, definitions, following)
  if (own !== undefined) return own
  for (const member of schema.allOf ?? []) {
    if (typeof member !== 'object') continue
    const found = requiredMessageOf(member, definitions, following)
    if (found !== undefined) return found
  }
  return undefined
}

export function isOptionalByKeptDefault(schema: JSONSchema, definitions?: SchemaDefinitions) {
  const memberDefault = schema.allOf?.find(isDefaultOnlyMember)?.default
  const isNullableByMember = schema.allOf?.some(isNullTypeMember) === true
  return hasKeptDefault(
    {
      ...schema,
      ...(isNullableByMember && { nullable: true }),
      ...(memberDefault !== undefined && { default: memberDefault }),
    },
    definitions,
  )
}
