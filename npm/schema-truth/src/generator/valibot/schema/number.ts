import { NUMBER_WIRE_PATTERN } from '../../../constants/index.js'
import {
  regexSource,
  valibotError,
  valibotRangeActions,
  valibotNumberActions,
  valibotWireNumberMetadata,
} from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'

/**
 * The Valibot schema of a number node. On the string wire the text has to match the JSON
 * number grammar before `Number` reads it, then it is checked finite; `float` / `float32`
 * carries its range.
 */
export function number(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  const errorMessage = schema['x-error-message']
  const requiredMessage = schema['x-required-message']
  const baseErrorArg = errorMessage
    ? valibotError(errorMessage)
    : requiredMessage
      ? valibotError(requiredMessage)
      : ''
  const isFloat32 = schema.format === 'float' || schema.format === 'float32'
  const actions = [
    ...(options?.wire === true ? ['v.finite()'] : []),
    ...valibotRangeActions(isFloat32 ? 'float32' : undefined),
    ...valibotNumberActions(schema),
  ]
  const base = `v.number(${baseErrorArg})`
  if (options?.wire === true) {
    const regexError = baseErrorArg === '' ? '' : `,${baseErrorArg}`
    return `v.pipe(v.string(),v.regex(${regexSource(NUMBER_WIRE_PATTERN)}${regexError}),${valibotWireNumberMetadata('number', schema)},v.transform((input)=>globalThis.Number(input)),${base},${actions.join(',')})`
  }
  if (actions.length > 0) return `v.pipe(${base},${actions.join(',')})`
  return errorMessage ? base : 'v.number()'
}
