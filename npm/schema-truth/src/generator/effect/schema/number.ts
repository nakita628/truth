import { NUMBER_RANGES } from '../../../constants/index.js'
import { effectError, effectNumberChecks, effectWireNumericInput } from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { ownValue } from '../../../utils/index.js'

/**
 * The Effect schema of a number node. On the string wire the text has to match the JSON
 * number grammar before it is decoded to a finite number; `float` / `float32` carries
 * its range.
 */
export function number(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  /** The range check of a fixed-width numeric `format` that has one and no filter of its own. */
  function rangeCheck(format: string | undefined, suffix = '') {
    const range = format === undefined ? undefined : ownValue(NUMBER_RANGES, format)
    if (range === undefined) return []
    return [`Schema.isBetween${suffix}({minimum:${range.minimum},maximum:${range.maximum}})`]
  }

  const errorMessage = schema['x-error-message'] ?? schema['x-required-message']
  const isFloat32 = schema.format === 'float' || schema.format === 'float32'
  const checks = [...rangeCheck(isFloat32 ? 'float32' : undefined), ...effectNumberChecks(schema)]
  const input = options?.wire === true ? effectWireNumericInput('number') : 'Schema.Number'
  const base = checks.length > 0 ? `${input}.check(${checks.join(',')})` : input
  return errorMessage ? `${base}.annotate(${effectError(errorMessage)})` : base
}
