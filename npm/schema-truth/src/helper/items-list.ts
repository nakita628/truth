import { isSchemaList } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'

/**
 * A draft 2019-09 `items` list read as the 2020-12 prefix it is: the list becomes
 * `prefixItems`, and `additionalItems`, which holds the elements after it, becomes the
 * `unevaluatedItems` rest the tuple generators read beside a prefix (#297). `undefined`
 * when `items` is not a list, or `prefixItems` is already there.
 */
export function itemsListAsPrefix(schema: JSONSchema): JSONSchema | undefined {
  if (!isSchemaList(schema.items) || schema.prefixItems !== undefined) return undefined
  const { items, additionalItems, ...rest } = schema
  return {
    ...rest,
    prefixItems: items,
    ...(additionalItems !== undefined && { unevaluatedItems: additionalItems }),
  }
}
