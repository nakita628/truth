import { isSchemaObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'

/** What a `prefixItems` node holds its elements to. */
export type TupleShape = {
  /** The schema of each leading position. */
  readonly prefix: readonly JSONSchema[]
  /** How many leading positions an array has to have: the others may be left out. */
  readonly required: number
  /** The elements after the prefix: a schema they meet, any value, or none allowed. */
  readonly rest: JSONSchema | 'open' | 'closed'
  /** A least length the positions do not already ask for. */
  readonly min: number | undefined
  /** A greatest length the positions do not already ask for. */
  readonly max: number | undefined
  /** The message for an element after the prefix that the tuple does not take (#754). */
  readonly restMessage: string | undefined
}

/**
 * The shape of an array with `prefixItems`, as JSON Schema 2020-12 reads it (#328).
 *
 * `prefixItems` checks the leading elements only as far as the array goes (Core
 * §10.3.1.1), so a position may be left out unless `minItems` reaches it. The elements
 * after the prefix meet `items`, or `unevaluatedItems` without it (§10.3.1.2, §11.2), and
 * are open when neither is written. A `maxItems` no longer than the prefix closes the
 * array as `items: false` does. `min` and `max` are what is left of `minItems` and
 * `maxItems` once the positions and the rest are written.
 */
export function tupleShape(schema: JSONSchema): TupleShape {
  const prefix = schema.prefixItems ?? []
  const { minItems, maxItems } = schema
  const isItemsRest = typeof schema.items === 'boolean' || isSchemaObject(schema.items)
  const restSchema = isItemsRest ? schema.items : schema.unevaluatedItems
  const written = isSchemaObject(restSchema) ? restSchema : restSchema === false ? 'closed' : 'open'
  const rest = maxItems !== undefined && maxItems <= prefix.length ? 'closed' : written
  const closedMessage =
    written === 'closed'
      ? undefined
      : (schema['x-maxItems-message'] ?? schema['x-length-message'] ?? schema['x-error-message'])
  const writtenMessage = isItemsRest
    ? schema['x-items-message']
    : schema['x-unevaluatedItems-message']
  return {
    prefix,
    required: Math.min(minItems ?? 0, prefix.length),
    rest,
    min: minItems !== undefined && minItems > prefix.length ? minItems : undefined,
    max:
      maxItems !== undefined && (maxItems < prefix.length || (rest !== 'closed' && maxItems > 0))
        ? maxItems
        : undefined,
    // An element that fails a schema has a message of its own; one past the end has none but
    // that of the keyword that closes the tuple, then the node's.
    restMessage:
      rest === 'open'
        ? undefined
        : rest !== 'closed'
          ? writtenMessage
          : written === 'closed'
            ? (writtenMessage ?? schema['x-error-message'])
            : closedMessage,
  }
}
