import { INTEGER_TEXT_PATTERN, NUMBER_RANGES } from '../constants/index.js'
import { isSchemaObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import {
  coerceDefault,
  definitionOf,
  jsonLiteral,
  makeOwnKey,
  normalizeTypes,
} from '../utils/index.js'
import type { DefaultSchema } from '../utils/index.js'
import { bigintFormatOf, bigintWireText, isBigintSchema, isBigintWire } from './bigint.js'
import { examplesOf, itemsSchemaOf } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/**
 * Host `$ref` name for OpenAPI component registration (hono-openapi
 * `components.schemas`). TypeBox stores this on the schema at construction
 * time — there is no post-construction `.meta()` — so it must land in the
 * factory options object. Empty when the caller omitted `ref`.
 */
export function typeboxRefOpt(ref?: string) {
  return ref === undefined ? [] : [`ref:${JSON.stringify(ref)}`]
}

/**
 * Returns OpenAPI/JSON Schema metadata fields as a list of TypeBox option
 * entries (`'key:value'` strings) ready to be joined into a `{...}` literal.
 *
 * Used by TypeBox type-level generators to embed metadata directly into the
 * `Type.X(payload, options)` constructor call. A host `ref` is emitted first
 * when supplied, in the same object as description / examples / deprecated.
 */
export function typeboxMetaOpts(schema: JSONSchema, ref?: string) {
  const examples = examplesOf(schema)
  return [
    ...typeboxRefOpt(ref),
    schema.description !== undefined
      ? `description:${JSON.stringify(schema.description)}`
      : undefined,
    examples !== undefined ? `examples:${serializeJSValue(examples)}` : undefined,
    schema.deprecated !== undefined ? `deprecated:${schema.deprecated}` : undefined,
    schema.externalDocs !== undefined
      ? `externalDocs:${serializeJSValue(schema.externalDocs)}`
      : undefined,
    schema.readOnly !== undefined ? `readOnly:${schema.readOnly}` : undefined,
    schema.writeOnly !== undefined ? `writeOnly:${schema.writeOnly}` : undefined,
  ].filter((v) => v !== undefined)
}

/**
 * Returns the TypeBox `default` option entry (`['default:1']`) for a schema, or
 * `[]` when absent/droppable. TypeBox v1's `Type.Optional(type)` takes one arg —
 * defaults must live on the inner type's options object, so every factory emits
 * its own default here rather than the wrapper passing a 2nd `Type.Optional` arg.
 * `stringWire` (for `query`/`path` coercion) emits the default in its string-wire
 * form (`'1'` / `'true'`), since the coerced `Type.String(...)` input is a string.
 */
export function typeboxDefaultOpt(
  schema: JSONSchema,
  stringWire = false,
  definitions?: SchemaDefinitions,
) {
  if (schema.default === undefined) return []
  const emitted = typeboxEmitted(schema, definitions)
  const result = coerceDefault(emitted, schema.default, emittedDefinitions(definitions))
  if (!result.keep) return []
  const value = stringWire ? wireDefaultText(schema, result.value) : result.value
  if (value === undefined) return []
  // An int64 / uint64 default its format's range refuses (a large one rounded when the JSON
  // was read) is left out, as the Codec would refuse it.
  if (!stringWire && isTypeboxInt64(schema) && !isInFormatRange(schema, value)) return []
  // A `Type.BigInt` (on the node, or beside a `$ref` or `allOf` to one) carries no default.
  // A number default is one `Value.Default` puts in and `Type.BigInt` then rejects, and a
  // bigint default is not JSON, so the schema would no longer go through `JSON.stringify`
  // (OpenAPI emission, Fastify route schemas, Ajv). Leaving it out keeps both right.
  if (
    typeof value === 'number' &&
    bigintFormatOf(emitted, definitions, isTypeboxBigint) === 'bigint'
  ) {
    return []
  }
  const formatLiteral =
    typeof value === 'boolean' || typeof value === 'number' ? `${value}` : jsonLiteral(value)
  return [`default:${formatLiteral}`]
}

/** The types in the order `typebox()` reads them: the first one it finds is emitted. */
const TYPEBOX_TYPE_ORDER = [
  'string',
  'number',
  'integer',
  'boolean',
  'array',
  'object',
  'date',
] as const

/**
 * The schema as the TypeBox node it is emitted as, for reading its default. A node of
 * several types is the first one `typebox()` reads (`['integer', 'string']` is a
 * `Type.String`, which takes `"5"`, not `5`), and a node with `properties` is an object.
 * A union is read from the keyword `typebox()` emits (`oneOf` before `anyOf`; an empty one
 * is a `Type.Any`, nullable as the node is), each member as it is emitted, leaving out a
 * member emitted as a `Type.BigInt`, which no number default fits, so the default is read
 * by a member that takes it. A union of nothing but such members is left as it is, for
 * the `Type.BigInt` check to leave its default out. A `$ref`, which `typebox()` reads
 * first, is read as its target, nullable as the node is; a reference already being read
 * ends there, as a cycle does. An object's `properties` and an array's `items` are read as
 * they are emitted; one that is a `$ref` is left for `coerceDefault` to resolve.
 */
function typeboxEmitted(
  schema: JSONSchema,
  definitions?: SchemaDefinitions,
  reading: ReadonlySet<string> = new Set(),
  // A node under the one the default is written on: a property, an item, a definition.
  isNested = false,
): JSONSchema {
  const emitted = (node: JSONSchema) => typeboxEmitted(node, definitions, reading, isNested)
  // A property or item that is a `$ref` stays one: `coerceDefault` resolves it to the
  // emitted definition (`emittedDefinitions`), at whatever depth the default reaches.
  const emittedChild = (node: JSONSchema) =>
    node.$ref === undefined ? typeboxEmitted(node, definitions, reading, true) : node
  const types = normalizeTypes(schema.type)
  // A nested `Type.BigInt` takes no JSON value (a number is what `Value.Default` would put
  // in and it rejects), so a default reaching one is dropped; only the `null` of a nullable
  // one is kept. The node the default is written on is checked by `typeboxDefaultOpt`.
  if (isNested && isTypeboxBigint(schema)) {
    return schema.nullable === true || types.includes('null')
      ? { enum: [], nullable: true }
      : { enum: [] }
  }
  // An `int64` / `uint64` integer is a Codec over a safe integer or a digit string (#124).
  // A default is written as its digits, which the Codec takes at any size, so a number past
  // the safe range keeps every digit it was read with.
  if (isTypeboxInt64(schema)) {
    const accepted: JSONSchema = { type: 'string', pattern: INTEGER_TEXT_PATTERN.source }
    return schema.nullable === true || types.includes('null')
      ? { ...accepted, nullable: true }
      : accepted
  }
  if (schema.$ref !== undefined) {
    const { $ref, nullable } = schema
    const target = reading.has($ref) ? undefined : definitionOf($ref, definitions)
    if (target === undefined) return schema
    // The node is the target's; of the keywords beside it, `typebox()` emits only the wrap.
    return typeboxEmitted(
      nullable === undefined ? target : { ...target, nullable },
      definitions,
      new Set([...reading, $ref]),
      isNested,
    )
  }
  const key =
    schema.oneOf !== undefined ? 'oneOf' : schema.anyOf !== undefined ? 'anyOf' : undefined
  if (key !== undefined) {
    const { oneOf: _oneOf, anyOf: _anyOf, ...rest } = schema
    const members = (schema[key] ?? []).map(emitted)
    if (members.length === 0) {
      return schema.nullable === true || types.includes('null') ? { nullable: true } : {}
    }
    const takers = members.filter(
      (member) => bigintFormatOf(member, definitions, isTypeboxBigint) !== 'bigint',
    )
    return { ...rest, [key]: takers.length === 0 ? members : takers }
  }
  if (schema.allOf !== undefined) return { ...schema, allOf: schema.allOf.map(emitted) }
  if (schema.enum !== undefined || schema.const !== undefined) return schema
  // The values of a record (`additionalProperties`) and of each pattern are read as they
  // are emitted too.
  const { additionalProperties, patternProperties } = schema
  const keyed: JSONSchema = {
    ...schema,
    ...(isSchemaObject(additionalProperties) && {
      additionalProperties: emittedChild(additionalProperties),
    }),
    ...(patternProperties !== undefined && {
      patternProperties: Object.fromEntries(
        Object.entries(patternProperties).map(([pattern, value]) => [
          pattern,
          isSchemaObject(value) ? emittedChild(value) : value,
        ]),
      ),
    }),
  }
  if (schema.properties !== undefined) {
    // An object default's properties are read as they are emitted too.
    const properties = Object.fromEntries(
      Object.entries(schema.properties).map(([name, property]) => [name, emittedChild(property)]),
    )
    return { ...keyed, type: types.includes('null') ? ['object', 'null'] : 'object', properties }
  }
  const first = TYPEBOX_TYPE_ORDER.find((type) => types.includes(type))
  const node: JSONSchema =
    first === undefined || types.filter((type) => type !== 'null').length < 2
      ? keyed
      : { ...keyed, type: types.includes('null') ? [first, 'null'] : first }
  // So are an array default's items: a `prefixItems` tuple's positions, and a draft-04
  // `items` list, which `typebox()` emits as an array of its first schema.
  const items = itemsSchemaOf(node.items)
  return {
    ...node,
    ...(node.prefixItems !== undefined && {
      prefixItems: node.prefixItems.map((position) =>
        isSchemaObject(position) ? emittedChild(position) : position,
      ),
    }),
    // `Type.Tuple` is closed, whatever `items` or `unevaluatedItems` sits beside `prefixItems`.
    ...(node.prefixItems !== undefined && node.prefixItems.length > 0
      ? { items: false, unevaluatedItems: false }
      : items !== undefined && { items: emittedChild(items) }),
  }
}

const emittedDefinitionsOf = new WeakMap<SchemaDefinitions, SchemaDefinitions>()

/**
 * Each definition as the TypeBox node it is emitted as ({@link typeboxEmitted}), read once
 * per definitions map. `coerceDefault` resolves a `$ref` against these, so a default that
 * reaches a definition through a property or an item, a recursive one included, is read
 * by the emitted node at every depth, and a definition shared by several paths is read once.
 */
function emittedDefinitions(definitions: SchemaDefinitions | undefined) {
  if (definitions === undefined) return undefined
  const known = emittedDefinitionsOf.get(definitions)
  if (known !== undefined) return known
  const emitted = Object.fromEntries(
    Object.entries(definitions).map(([name, definition]) => [
      name,
      typeboxEmitted(definition, definitions, new Set(), true),
    ]),
  )
  emittedDefinitionsOf.set(definitions, emitted)
  return emitted
}

/**
 * A default as the text a string wire reads. A {@link isBigintWire} node is decoded with
 * `BigInt`, so its default is spelled in digits, a digit-text default as written (a
 * number would round it), and one outside the `int64` / `uint64` range, such as a `uint64`
 * maximum a number rounds up, has no text the wire takes: `undefined`.
 */
function wireDefaultText(schema: JSONSchema, value: unknown) {
  if (!isBigintWire(schema)) return String(value)
  const raw = schema.default
  const text =
    typeof raw === 'string' && INTEGER_TEXT_PATTERN.test(raw) ? raw : bigintWireText(value)
  if (!INTEGER_TEXT_PATTERN.test(text)) return text
  const range = schema.format === undefined ? undefined : NUMBER_RANGES[schema.format]
  const digits = BigInt(text)
  if (
    range !== undefined &&
    (digits < BigInt(range.minimum.slice(0, -1)) || digits > BigInt(range.maximum.slice(0, -1)))
  ) {
    return undefined
  }
  return text
}

/**
 * Whether TypeBox emits the node as a `Type.BigInt`: an integer of `format: bigint` whose
 * `type` names no `string` or `number`, which `typebox()` reads first. An int64 or uint64
 * integer is a `Type.Integer`, which takes a number default, so a union with such a member
 * keeps its default.
 */
/** Whether `value`, a number or digits, is inside the node's int64 / uint64 range. */
function isInFormatRange(schema: JSONSchema, value: unknown) {
  const range =
    schema.format === 'int64' || schema.format === 'uint64'
      ? NUMBER_RANGES[schema.format]
      : undefined
  if (range === undefined) return true
  if (typeof value !== 'number' && typeof value !== 'string') return true
  if (typeof value === 'number' && !Number.isInteger(value)) return true
  if (typeof value === 'string' && !INTEGER_TEXT_PATTERN.test(value)) return true
  const big = BigInt(value)
  return (
    big >= BigInt(range.minimum.replace(/n$/u, '')) &&
    big <= BigInt(range.maximum.replace(/n$/u, ''))
  )
}

/** Whether `typebox()` emits the node as the int64 / uint64 body Codec (`bigintBody`). */
function isTypeboxInt64(node: DefaultSchema) {
  if (node.format !== 'int64' && node.format !== 'uint64') return false
  const types = normalizeTypes(node.type)
  return types.includes('integer') && !types.includes('string') && !types.includes('number')
}

function isTypeboxBigint(node: DefaultSchema) {
  if (node.format !== 'bigint' || !isBigintSchema(node)) return false
  // `typebox()` reads `string` and `number` before `integer`.
  const types = normalizeTypes(node.type)
  return !types.includes('string') && !types.includes('number')
}

/**
 * Whether the TypeBox output carries the node's `default` (see {@link typeboxDefaultOpt}):
 * a kept default, except a number one on a `Type.BigInt`, which is left out. The node is
 * `Type.Optional` exactly when this holds, so a required key whose default is left out
 * stays required.
 */
export function hasTypeboxDefault(
  schema: JSONSchema,
  stringWire = false,
  definitions?: SchemaDefinitions,
) {
  return typeboxDefaultOpt(schema, stringWire, definitions).length > 0
}

/**
 * Serializes a value into a JavaScript expression string.
 *
 * - Strings, numbers, booleans, null: via `JSON.stringify`
 * - Arrays: `[elem1,elem2,...]`
 * - Plain objects: `{key1:value1,...}` with bare identifiers when possible
 * - Undefined values inside objects are skipped
 * - A `__proto__` key is written as a computed key, so it stays an own property
 */
export function serializeJSValue(value: unknown): string {
  if (value === undefined) return 'undefined'
  if (value === null) return 'null'
  if (typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) {
    return `[${value.map(serializeJSValue).join(',')}]`
  }
  const entries = Object.entries(value).filter(([, v]) => v !== undefined)
  if (entries.length === 0) return '{}'
  // A plain `__proto__:` (quoted or not) sets the literal's prototype; only a computed key
  // makes it an own property.
  const parts = entries.map(([k, v]) => `${makeOwnKey(k)}:${serializeJSValue(v)}`)
  return `{${parts.join(',')}}`
}
