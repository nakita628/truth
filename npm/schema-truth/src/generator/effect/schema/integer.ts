import { NUMBER_RANGES } from '../../../constants/index.js'
import { isInt64 } from '../../../guard/index.js'
import { bigintBounds, bigintCall, bigintLiteral } from '../../../helper/bigint.js'
import {
  effectError,
  effectInt64Input,
  effectNumberChecks,
  effectWireNumericInput,
} from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { ownValue } from '../../../utils/index.js'

/**
 * The Effect schema of an integer node. `int64` / `uint64` are bigints wherever they come
 * from, `bigint` is one too, `int32` / `uint32` are their own filters, and on the string
 * wire the text has to match the integer grammar before it is decoded to a finite number.
 */
export function integer(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  /** The range check of `int64` / `uint64`, over bigints. */
  function int64Range(format: string) {
    const range = ownValue(NUMBER_RANGES, format)
    if (range === undefined) return ''
    return `Schema.isBetweenBigInt({minimum:${range.minimum},maximum:${range.maximum}})`
  }

  const isWire = options?.wire === true
  const errorMessage = schema['x-error-message'] ?? schema['x-required-message']
  const annotate = (base: string) =>
    errorMessage ? `${base}.annotate(${effectError(errorMessage)})` : base
  if (schema.format === 'bigint' || isInt64(schema)) {
    const lit = schema.format === 'bigint' ? bigintCall : bigintLiteral
    const checks = [
      ...(schema.format === 'bigint' ? [] : [int64Range(schema.format ?? '')]),
      ...effectNumberChecks(bigintBounds(schema), lit, 'BigInt'),
    ].filter((check) => check !== '')
    const input =
      schema.format === 'bigint'
        ? isWire
          ? 'Schema.BigIntFromString'
          : 'Schema.BigInt'
        : effectInt64Input(isWire)
    return annotate(checks.length > 0 ? `${input}.check(${checks.join(',')})` : input)
  }
  const intCheck =
    schema.format === 'int32' || schema.format === 'uint32'
      ? `Schema.${schema.format === 'uint32' ? 'isUint32' : 'isInt32'}(${errorMessage ? effectError(errorMessage) : ''})`
      : errorMessage
        ? `Schema.isInt(${effectError(errorMessage)})`
        : 'Schema.isInt()'
  const checks = [intCheck, ...effectNumberChecks(schema)]
  const input = isWire ? effectWireNumericInput('integer') : 'Schema.Number'
  return `${input}.check(${checks.join(',')})`
}
