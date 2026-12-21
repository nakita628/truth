import { INTEGER_TEXT_PATTERN } from '../../../constants/index.js'
import { isInt64 } from '../../../guard/index.js'
import { bigintBounds, bigintCall, bigintLiteral } from '../../../helper/bigint.js'
import { regexSource } from '../../../helper/format.js'
import {
  valibotError,
  valibotInt64Input,
  valibotNumberActions,
  valibotRangeActions,
  valibotWireNumberMetadata,
} from '../../../helper/index.js'
import { integerWirePattern } from '../../../helper/wire.js'
import type { JSONSchema } from '../../../parser/index.js'

/**
 * The Valibot schema of an integer node. `int64` / `uint64` are bigints wherever they
 * come from, `bigint` is one too, `int32` / `uint32` carry their range, and on the
 * string wire the text has to match the integer grammar before `Number` reads it, and is
 * then checked a safe integer.
 */
export function integer(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  const isWire = options?.wire === true
  const errorMessage = schema['x-error-message']
  const requiredMessage = schema['x-required-message']
  const baseErrorArg = errorMessage
    ? valibotError(errorMessage)
    : requiredMessage
      ? valibotError(requiredMessage)
      : ''
  if (schema.format === 'bigint') {
    const actions = valibotNumberActions(bigintBounds(schema), bigintCall)
    const base = `v.bigint(${baseErrorArg})`
    const items = isWire
      ? [
          'v.string()',
          `v.regex(${regexSource(INTEGER_TEXT_PATTERN)})`,
          'v.transform((input)=>globalThis.BigInt(input))',
          base,
        ]
      : [base]
    if (items.length === 1 && actions.length === 0) return errorMessage ? base : 'v.bigint()'
    return `v.pipe(${[...items, ...actions].join(',')})`
  }
  if (isInt64(schema)) {
    const actions = [
      ...valibotRangeActions(schema.format),
      ...valibotNumberActions(bigintBounds(schema), bigintLiteral),
    ]
    return `v.pipe(${[...valibotInt64Input(isWire, baseErrorArg), ...actions].join(',')})`
  }
  const integerAction = isWire
    ? `v.safeInteger(${errorMessage ? baseErrorArg : ''})`
    : `v.integer(${errorMessage ? baseErrorArg : ''})`
  const actions = [
    integerAction,
    ...valibotRangeActions(schema.format),
    ...valibotNumberActions(schema),
  ]
  const regexError = baseErrorArg === '' ? '' : `,${baseErrorArg}`
  const input = isWire
    ? [
        'v.string()',
        `v.regex(${integerWirePattern()}${regexError})`,
        valibotWireNumberMetadata('integer', schema),
        'v.transform((input)=>globalThis.Number(input))',
      ]
    : []
  return `v.pipe(${[...input, `v.number(${baseErrorArg})`, ...actions].join(',')})`
}
