import { joinChecks, zodBaseError, zodError, zodWireNumber } from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'

/**
 * Generates a Zod schema for number types (number / float32 / float64), with
 * min/max/multipleOf constraints and `x-*-message` vendor extensions translated
 * to Zod v4 `{error: "msg"}` parameters.
 */
export function number(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  const isWire = options?.wire === true
  const errorMessage = schema['x-error-message']
  const requiredMessage = schema['x-required-message']
  const isCoerce = schema['x-coerce'] === true && !isWire
  // Coercion converts undefined → NaN before the error handler runs, and wire text is
  // never undefined once it reaches the grammar, so drop x-required-message.
  const baseErrorArg = zodBaseError(errorMessage, isCoerce || isWire ? undefined : requiredMessage)
  const isFloat32 = schema.format === 'float' || schema.format === 'float32'
  const isFloat64 = schema.format === 'float64'
  const base = isFloat32
    ? `z.float32(${baseErrorArg})`
    : isFloat64
      ? `z.float64(${baseErrorArg})`
      : isCoerce
        ? `z.coerce.number(${baseErrorArg})`
        : `z.number(${baseErrorArg})`
  // v3.0: separate inclusive (.min()) / exclusive (.gt() / .positive()) slots
  const minimumMessage = schema['x-minimum-message']
  const exclusiveMinMessage = schema['x-exclusiveMinimum-message']
  const minErrorArg = minimumMessage ? zodError(minimumMessage) : ''
  const minErrorPart = minErrorArg ? `,${minErrorArg}` : ''
  const exMinErrorArg = exclusiveMinMessage ? zodError(exclusiveMinMessage) : ''
  const exMinErrorPart = exMinErrorArg ? `,${exMinErrorArg}` : ''
  const inclusiveMinimum = (() => {
    if (schema.minimum !== undefined) {
      if (schema.minimum === 0 && schema.exclusiveMinimum === true) {
        return `.positive(${exMinErrorArg})`
      }
      if (schema.minimum === 0 && schema.exclusiveMinimum === false) {
        return `.nonnegative(${minErrorArg})`
      }
      if (schema.exclusiveMinimum === true) {
        return `.gt(${schema.minimum}${exMinErrorPart})`
      }
      return `.min(${schema.minimum}${minErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMinimum` is a bound of its own, checked beside `minimum`.
  const exclusiveMinimum =
    typeof schema.exclusiveMinimum === 'number'
      ? `.gt(${schema.exclusiveMinimum}${exMinErrorPart})`
      : undefined
  const minimum = joinChecks(inclusiveMinimum, exclusiveMinimum)
  const maximumMessage = schema['x-maximum-message']
  const exclusiveMaxMessage = schema['x-exclusiveMaximum-message']
  const maxErrorArg = maximumMessage ? zodError(maximumMessage) : ''
  const maxErrorPart = maxErrorArg ? `,${maxErrorArg}` : ''
  const exMaxErrorArg = exclusiveMaxMessage ? zodError(exclusiveMaxMessage) : ''
  const exMaxErrorPart = exMaxErrorArg ? `,${exMaxErrorArg}` : ''
  const inclusiveMaximum = (() => {
    if (schema.maximum !== undefined) {
      if (schema.maximum === 0 && schema.exclusiveMaximum === true) {
        return `.negative(${exMaxErrorArg})`
      }
      if (schema.maximum === 0 && schema.exclusiveMaximum === false) {
        return `.nonpositive(${maxErrorArg})`
      }
      if (schema.exclusiveMaximum === true) {
        return `.lt(${schema.maximum}${exMaxErrorPart})`
      }
      return `.max(${schema.maximum}${maxErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMaximum` is a bound of its own, checked beside `maximum`.
  const exclusiveMaximum =
    typeof schema.exclusiveMaximum === 'number'
      ? `.lt(${schema.exclusiveMaximum}${exMaxErrorPart})`
      : undefined
  const maximum = joinChecks(inclusiveMaximum, exclusiveMaximum)
  const multipleOfMessage = schema['x-multipleOf-message']
  const multipleOfErrorArg = multipleOfMessage
    ? `,${zodError(multipleOfMessage)}`
    : baseErrorArg
      ? `,${baseErrorArg}`
      : ''
  const multipleOf =
    schema.multipleOf !== undefined
      ? `.multipleOf(${schema.multipleOf}${multipleOfErrorArg})`
      : undefined
  const innerChain = [base, minimum, maximum, multipleOf].filter((v) => v !== undefined).join('')
  if (isWire) return zodWireNumber('number', innerChain)
  if (isCoerce && (isFloat32 || isFloat64)) {
    return `z.coerce.number(${baseErrorArg}).pipe(${innerChain})`
  }
  return innerChain
}
