import { isDefinitionKeyword, isRecord, isStringWireLocation } from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { definitionOf } from './default.js'
import { DATA_KEYWORDS } from './hoist-refs.js'
import { decidingKeywords } from './not.js'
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
