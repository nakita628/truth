import {
  hasCombinator,
  isDefinitionKeyword,
  isNullable,
  isRecord,
  isSchemaObject,
  isStringWireLocation,
} from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes, ownValue } from '../utils/index.js'
import { hasNode } from './additional-beside.js'
import { definitionOf } from './default.js'
import { DATA_KEYWORDS } from './hoist-refs.js'
import { decidingKeywords, isBigintFormat } from './not.js'
import { itemsSchemaOf } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/** Keywords whose value maps names to schemas, so a name in it is no keyword. */
const SCHEMA_MAPS: ReadonlySet<string> = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
])

/**
 * `schema` with every `$ref` to a definition replaced by what it names. One on a cycle stays
 * where the cycle closes.
 */
function withoutRefs(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  open: readonly string[],
): JSONSchema {
  if (!isRecord(schema)) return schema
  const inline = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(inline)
    return isRecord(value) ? withoutRefs(value, definitions, open) : value
  }
  const read: JSONSchema = Object.fromEntries(
    Object.entries(schema).map(([key, value]) => {
      if (DATA_KEYWORDS.has(key) || isDefinitionKeyword(key)) return [key, value]
      if (!SCHEMA_MAPS.has(key) || !isRecord(value)) return [key, inline(value)]
      return [
        key,
        Object.fromEntries(Object.entries(value).map(([name, member]) => [name, inline(member)])),
      ]
    }),
  )
  const { $ref, ...beside } = read
  const target =
    $ref === undefined || open.includes($ref) ? undefined : definitionOf($ref, definitions)
  if ($ref === undefined || target === undefined) return read
  const named = withoutRefs(target, definitions, [...open, $ref])
  return decidingKeywords(beside).length === 0 ? named : { allOf: [named, beside] }
}

/**
 * How a schema that checks a value the node has read is generated: `not`, `if`, `contains`, a
 * dependent schema. The text of a query, header, path or cookie parameter is a number, a boolean
 * or a list by then, so the schema reads that value and no text (#724). A definition of the
 * document is declared as it reads text, so a `$ref` to one is written out; a component of an
 * OpenAPI document (`openapi`) is declared as it reads a body, and stays a name.
 */
export function onReadValue<T extends EmitOptions>(
  schema: JSONSchema,
  options: T | undefined,
): readonly [schema: JSONSchema, options: Omit<T, 'paramIn'> | undefined] {
  if (options === undefined || !isStringWireLocation(options.paramIn)) return [schema, options]
  const { paramIn: _wire, ...rest } = options
  return [options.openapi === true ? schema : withoutRefs(schema, options.definitions, []), rest]
}

const NUMBER_KEYWORDS = [
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
] as const

/** Whether the generators read a node into a bigint. */
function isBigintNode(node: JSONSchema) {
  const types = normalizeTypes(node.type)
  return isBigintFormat(node) && types.includes('integer') && !types.includes('number')
}

/** What a schema asks of a bigint, where it says something of a number; the schema if not. */
function bigintCheck(schema: JSONSchema, node: JSONSchema): JSONSchema {
  const types = normalizeTypes(schema.type)
  const isNumeric = types.includes('integer') || types.includes('number')
  if (types.length > 0 && !isNumeric) return schema
  const { type: _type, format: _format, const: only, enum: listed, ...rest } = schema
  // A literal is written as a number, so an integer is the range of one value.
  const values = only === undefined ? listed : [only]
  const integers = values?.filter((value) => Number.isInteger(value)) ?? []
  if (
    !isNumeric &&
    integers.length === 0 &&
    NUMBER_KEYWORDS.every((key) => schema[key] === undefined)
  ) {
    return schema
  }
  // A value of another type that the two share is checked by the schema as it is written.
  const others = [types.length === 0 ? node.type : schema.type]
    .flat()
    .flatMap((type) =>
      type === undefined || ['integer', 'number', 'null'].includes(type)
        ? []
        : [{ ...schema, type }],
    )
  if (others.length > 0) {
    const numeric: JSONSchema = {
      ...schema,
      type: isNullable(types.length === 0 ? node : schema) ? ['integer', 'null'] : 'integer',
    }
    return { anyOf: [bigintCheck(numeric, { type: 'integer' }), ...others] }
  }
  const takesNull = types.length === 0 ? isNullable(node) : isNullable(schema)
  const bigint: JSONSchema = {
    ...rest,
    type: takesNull ? ['integer', 'null'] : 'integer',
    format: 'bigint',
  }
  if (values === undefined) return bigint
  const texts = values.filter((value) => !Number.isInteger(value))
  const literals: readonly JSONSchema[] = [
    ...integers.map((value) => ({
      type: 'integer' as const,
      format: 'bigint' as const,
      minimum: Number(value),
      maximum: Number(value),
    })),
    ...(texts.length === 0 ? [] : [{ enum: texts }]),
  ]
  const [literal] = literals
  const isAlone = decidingKeywords(rest).length === 0
  const union = literals.length === 1 && literal !== undefined ? literal : { anyOf: literals }
  return isAlone ? union : { allOf: [bigint, union] }
}

/**
 * `schema`, which checks a value `node` has read, as it reads that value: an `int64`, `uint64`
 * or `bigint` integer is a bigint by then, in a property or an element too, and a schema that
 * compares numbers never matched it (#761). `format: 'bigint'` reads a bigint as it is. The
 * schema as given where the node reads none, or where nothing in it looks at one; a node with
 * a combinator is checked on the value that was sent (#723).
 */
export function onBigints(
  schema: JSONSchema,
  node: JSONSchema,
  definitions: SchemaDefinitions | undefined,
): JSONSchema {
  if (!hasNode(node, isBigintNode, definitions)) return schema
  const read = (part: JSONSchema, owner: JSONSchema, seen: readonly string[] = []): JSONSchema => {
    if (!isSchemaObject(part)) return part
    const { $ref } = owner
    if ($ref !== undefined && !seen.includes($ref)) {
      return read(part, definitionOf($ref, definitions) ?? {}, [...seen, $ref])
    }
    if (hasCombinator(owner)) return part
    const same = (inner: JSONSchema) => read(inner, owner)
    const items = itemsSchemaOf(owner.items)
    const { allOf, anyOf, oneOf, not, if: condition, then: consequent, else: alternative } = part
    const held: JSONSchema = {
      ...part,
      ...(allOf !== undefined && { allOf: allOf.map(same) }),
      ...(anyOf !== undefined && { anyOf: anyOf.map(same) }),
      ...(oneOf !== undefined && { oneOf: oneOf.map(same) }),
      ...(not !== undefined && { not: same(not) }),
      ...(condition !== undefined && { if: same(condition) }),
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      ...(consequent !== undefined && { then: same(consequent) }),
      ...(alternative !== undefined && { else: same(alternative) }),
      ...(part.dependentSchemas !== undefined && {
        dependentSchemas: Object.fromEntries(
          Object.entries(part.dependentSchemas).map(([key, dependent]) => [key, same(dependent)]),
        ),
      }),
      ...(part.properties !== undefined && {
        properties: Object.fromEntries(
          Object.entries(part.properties).map(([key, property]) => [
            key,
            read(property, ownValue(owner.properties ?? {}, key) ?? {}),
          ]),
        ),
      }),
      ...(items !== undefined &&
        isSchemaObject(items) &&
        part.items !== undefined &&
        !Array.isArray(part.items) && { items: read(itemsSchemaOf(part.items) ?? {}, items) }),
      ...(items !== undefined &&
        isSchemaObject(items) &&
        part.contains !== undefined && { contains: read(part.contains, items) }),
    }
    return isBigintNode(owner) ? bigintCheck(held, owner) : held
  }
  const whole = withoutRefs(schema, definitions, [])
  const result = read(whole, node)
  return JSON.stringify(result) === JSON.stringify(whole) ? schema : result
}

/**
 * The schema an element of a list is read by, for a `contains` that checks the elements: the
 * one of `prefixItems` and `items` when every one of them reads a bigint, or none does. A list
 * that mixes the two is compared as numbers.
 */
export function elementRead(
  list: JSONSchema,
  definitions: SchemaDefinitions | undefined,
): JSONSchema {
  const items = itemsSchemaOf(list.items)
  const elements = [...(list.prefixItems ?? []), ...(isSchemaObject(items) ? [items] : [])]
  const isOneKind = elements.every((element) => hasNode(element, isBigintNode, definitions))
  return (isOneKind ? elements[0] : undefined) ?? {}
}
