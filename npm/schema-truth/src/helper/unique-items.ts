import type { JSONSchema } from '../parser/index.js'
import { isWithinTypes } from './sanitize.js'
import { arrayElementOf } from './schema.js'

/** The JSON types whose values a `Set` tells apart as JSON equality does. */
const SCALAR_TYPES: readonly string[] = ['string', 'number', 'integer', 'boolean', 'null']

/**
 * Whether every element of the array `schema` describes is a JSON scalar, by what its
 * `items` says of its type (a `$ref` is followed). A `Set` tells scalars apart as JSON
 * equality does (Core 2020-12 §4.2.2), so `uniqueItems` keeps the `Set` there. It holds an
 * object or an array by reference, so two equal ones were not duplicates (#641). A tuple
 * reads its positions apart from `items`, and is not one.
 */
export function hasScalarItems(
  schema: JSONSchema,
  definitions?: { readonly [name: string]: JSONSchema },
) {
  if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) return false
  const element = arrayElementOf(schema).schema
  return (
    element === false ||
    (element !== undefined && isWithinTypes(element, SCALAR_TYPES, definitions))
  )
}

/**
 * Whether reading an element of the array `schema` describes hands it back as it was sent:
 * a scalar, or any value (no `items`, or `items: {}`). An object may come out without a key
 * the target drops, or with a default filled in, so `uniqueItems` compares such elements as
 * they were sent, before the array reads them: JSON Schema compares the instance, and two
 * objects that differ in a dropped key are not duplicates (#641).
 */
export function readsItemsAsSent(
  schema: JSONSchema,
  definitions?: { readonly [name: string]: JSONSchema },
) {
  if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) return false
  const element = arrayElementOf(schema).schema
  return (
    element === undefined ||
    (element !== false && Object.keys(element).length === 0) ||
    hasScalarItems(schema, definitions)
  )
}

/**
 * The test that the elements of the array `param` are unique by JSON equality (Core 2020-12
 * §4.2.2): an array equals one of the same length whose elements are equal in order, and an
 * object equals one with the same keys whose values are equal, in any key order. Any other
 * value equals what is `===` to it, so `0` equals `-0` and an object that is not a plain
 * one (a `Date`) only itself. A `Set` held two equal objects or arrays apart (#641).
 */
export function uniqueElementsTest(param: string) {
  return `((elements: readonly unknown[]) => { const isPlain = (value: object) => { const proto = globalThis.Object.getPrototypeOf(value); return proto === globalThis.Object.prototype || proto === null }; const equal = (a: unknown, b: unknown): boolean => a === b || (typeof a === 'object' && typeof b === 'object' && a !== null && b !== null && (globalThis.Array.isArray(a) ? globalThis.Array.isArray(b) && a.length === b.length && a.every((element, i) => equal(element, b[i])) : !globalThis.Array.isArray(b) && isPlain(a) && isPlain(b) && globalThis.Object.keys(a).length === globalThis.Object.keys(b).length && globalThis.Object.keys(a).every((key) => globalThis.Object.hasOwn(b, key) && equal(globalThis.Reflect.get(a, key), globalThis.Reflect.get(b, key))))); return elements.every((element, i) => elements.findIndex((other) => equal(element, other)) === i) })(${param})`
}
