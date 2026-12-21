import { NUMBER_RANGES } from '../constants/index.js'
import type { TypeboxOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'

/**
 * Options for a nested TypeBox node: the same as `options` but without a
 * host `ref`, so only the outermost factory of a declaration receives it.
 */
export function nestedTypeboxOptions(options?: TypeboxOptions) {
  if (options === undefined) return undefined
  return {
    ...(options.openapi !== undefined && { openapi: options.openapi }),
    ...(options.readonly !== undefined && { readonly: options.readonly }),
    ...(options.paramIn !== undefined && { paramIn: options.paramIn }),
    ...(options.cyclicRefs !== undefined && { cyclicRefs: options.cyclicRefs }),
    ...(options.definitions !== undefined && { definitions: options.definitions }),
    ...(options.unsafeCodeExtensions !== undefined && {
      unsafeCodeExtensions: options.unsafeCodeExtensions,
    }),
  }
}

/**
 * The bounds a fixed-width format (`int32` / `uint32` for an integer, `float` / `float32`
 * for a number) adds to a node, as the literals to emit: each is left out when the node's
 * own bound on that side is already as tight, so the tighter of the two applies.
 */
export function fixedWidthBounds(schema: JSONSchema, kind: 'integer' | 'number') {
  const { format, minimum, maximum, exclusiveMinimum, exclusiveMaximum } = schema
  const range =
    kind === 'integer'
      ? format === 'int32' || format === 'uint32'
        ? NUMBER_RANGES[format]
        : undefined
      : format === 'float' || format === 'float32'
        ? NUMBER_RANGES.float32
        : undefined
  if (range === undefined) return {}
  const lowerBounds = [
    ...(minimum === undefined ? [] : [minimum]),
    ...(typeof exclusiveMinimum === 'number' ? [exclusiveMinimum] : []),
  ]
  const upperBounds = [
    ...(maximum === undefined ? [] : [maximum]),
    ...(typeof exclusiveMaximum === 'number' ? [exclusiveMaximum] : []),
  ]
  // TypeBox's `Value.Create` starts at `minimum` and never reads `multipleOf`, so beside a
  // divisor each bound is the nearest multiple inside the range.
  const { multipleOf } = schema
  const step = typeof multipleOf === 'number' && multipleOf > 0 ? multipleOf : undefined
  const low =
    step === undefined ? range.minimum : String(Math.ceil(Number(range.minimum) / step) * step)
  const high =
    step === undefined ? range.maximum : String(Math.floor(Number(range.maximum) / step) * step)
  return {
    minimum: lowerBounds.some((bound) => bound >= Number(range.minimum)) ? undefined : low,
    maximum: upperBounds.some((bound) => bound <= Number(range.maximum)) ? undefined : high,
  }
}
