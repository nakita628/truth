import { isPlainObject, isPrimitive } from '../guard/index.js'
import { normalizeTypes } from '../utils/index.js'
import { isMultipleOf } from './multiple-of.js'
import { isPatternRefused } from './regex.js'

/** A schema as the parsed document holds it: any keyword may have any value. */
type Written = { readonly [keyword: string]: unknown }

/** Whether `limit` is a number that `test` refuses. */
function isPast(limit: unknown, test: (limit: number) => boolean) {
  return typeof limit === 'number' && test(limit)
}

/** Whether `value` is of none of the `types`, as JSON Schema names them. */
function isOtherType(types: readonly string[], value: unknown) {
  if (types.length === 0) return false
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value
  return !types.some((name) => name === type || (name === 'integer' && Number.isInteger(value)))
}

function isObjectRefused(schema: Written, value: Written) {
  const keys = Object.keys(value)
  const required: readonly unknown[] = Array.isArray(schema.required) ? schema.required : []
  if (required.some((key) => typeof key === 'string' && !Object.hasOwn(value, key))) return true
  if (isPast(schema.minProperties, (limit) => keys.length < limit)) return true
  if (isPast(schema.maxProperties, (limit) => keys.length > limit)) return true
  const properties = isPlainObject(schema.properties) ? schema.properties : {}
  if (
    keys.some(
      (key) =>
        Object.hasOwn(properties, key) &&
        isPlainObject(properties[key]) &&
        isRefusedValue(properties[key], value[key]),
    )
  ) {
    return true
  }
  return (
    schema.additionalProperties === false &&
    schema.patternProperties === undefined &&
    keys.some((key) => !Object.hasOwn(properties, key))
  )
}

/**
 * Whether the keywords of `schema` that hold a JSON value of the type of `value` refuse it.
 *
 * Read from the keywords that tell on their own; one that takes more to read (a combinator, a
 * `$ref`, a `format`) refuses nothing here. The `type` of `schema` itself is left to the caller
 * (`isTyped`), as a document that quotes `type: 'string'` beside `enum: [1, 2]` means its values.
 */
export function isRefusedValue(schema: Written, value: unknown, isTyped = true): boolean {
  const types = [schema.type].flat().filter((type) => typeof type === 'string')
  if (isTyped && schema.nullable !== true && isOtherType(normalizeTypes(types), value)) return true
  if (isTyped && isPrimitive(schema.const) && isPrimitive(value) && schema.const !== value) {
    return true
  }
  if (typeof value === 'string') {
    const { pattern } = schema
    // Counted in characters (code points), as JSON Schema counts them.
    const { length } = value.replaceAll(/./gsu, '-')
    return (
      isPast(schema.minLength, (limit) => length < limit) ||
      isPast(schema.maxLength, (limit) => length > limit) ||
      (typeof pattern === 'string' && isPatternRefused(pattern, value))
    )
  }
  if (typeof value === 'number') {
    return (
      isPast(schema.minimum, (limit) => value < limit) ||
      isPast(schema.maximum, (limit) => value > limit) ||
      isPast(schema.exclusiveMinimum, (limit) => value <= limit) ||
      isPast(schema.exclusiveMaximum, (limit) => value >= limit) ||
      !isMultipleOf(value, schema.multipleOf)
    )
  }
  if (Array.isArray(value)) {
    const elements: readonly unknown[] = value
    const { items } = schema
    return (
      isPast(schema.minItems, (limit) => elements.length < limit) ||
      isPast(schema.maxItems, (limit) => elements.length > limit) ||
      (schema.prefixItems === undefined &&
        isPlainObject(items) &&
        elements.some((element) => isRefusedValue(items, element)))
    )
  }
  return isPlainObject(value) && isObjectRefused(schema, value)
}
