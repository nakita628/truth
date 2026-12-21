import { fixedWidthBounds } from '../../../helper/index.js'
import { typeboxDefaultOpt, typeboxMetaOpts, typeboxRefOpt } from '../../../helper/meta.js'
import type { JSONSchema } from '../../../parser/index.js'

export function number(schema: JSONSchema, ref?: string) {
  const errorMessage = schema['x-error-message']
  const requiredMessage = schema['x-required-message']
  const minMessage = schema['x-minimum-message']
  const maxMessage = schema['x-maximum-message']
  const exclusiveMinimumMessage = schema['x-exclusiveMinimum-message']
  const exclusiveMaximumMessage = schema['x-exclusiveMaximum-message']
  // Draft-04 spells an exclusive bound as `minimum` plus a boolean `exclusiveMinimum`.
  // TypeBox reads the numeric keyword only, so the bound moves under it; its message is
  // the exclusive keyword's, as in every other target.
  const minimumKeyword =
    schema.exclusiveMinimum === true && schema.minimum !== undefined
      ? 'exclusiveMinimum'
      : 'minimum'
  const maximumKeyword =
    schema.exclusiveMaximum === true && schema.maximum !== undefined
      ? 'exclusiveMaximum'
      : 'maximum'
  const multipleOfMessage = schema['x-multipleOf-message']
  // ajv-errors `errorMessage`: string for the common case (only
  // `x-error-message` set); object form when per-keyword messages are
  // present, with `x-error-message` joining as the catch-all under the
  // ajv-errors `_` convention. See typebox/integer.ts for the same pattern.
  // A fixed-width format holds the value to its range too, as every other target does. Where
  // its bound is the tighter one, it is the only bound on that side: TypeBox's `Value.Create`
  // reads an `exclusiveMinimum` ahead of `minimum`, and a keyword's message would report the
  // format's range, which falls to `x-error-message` as on the string wire.
  const formatBounds = fixedWidthBounds(schema, 'number')
  const isLowerFromFormat = formatBounds.minimum !== undefined
  const isUpperFromFormat = formatBounds.maximum !== undefined
  const perKeywordEntries: string[] = []
  if (requiredMessage) perKeywordEntries.push(`required:${JSON.stringify(requiredMessage)}`)
  if (minMessage && minimumKeyword === 'minimum' && !isLowerFromFormat) {
    perKeywordEntries.push(`minimum:${JSON.stringify(minMessage)}`)
  }
  if (maxMessage && maximumKeyword === 'maximum' && !isUpperFromFormat) {
    perKeywordEntries.push(`maximum:${JSON.stringify(maxMessage)}`)
  }
  if (exclusiveMinimumMessage && !isLowerFromFormat) {
    perKeywordEntries.push(`exclusiveMinimum:${JSON.stringify(exclusiveMinimumMessage)}`)
  }
  if (exclusiveMaximumMessage && !isUpperFromFormat) {
    perKeywordEntries.push(`exclusiveMaximum:${JSON.stringify(exclusiveMaximumMessage)}`)
  }
  if (multipleOfMessage) perKeywordEntries.push(`multipleOf:${JSON.stringify(multipleOfMessage)}`)
  const errorMessageField =
    perKeywordEntries.length === 0
      ? errorMessage
        ? `errorMessage:${JSON.stringify(errorMessage)}`
        : undefined
      : `errorMessage:{${perKeywordEntries.join(',')}${
          errorMessage ? `,_:${JSON.stringify(errorMessage)}` : ''
        }}`

  const opts = [
    ...typeboxRefOpt(ref),
    ...(isLowerFromFormat
      ? [`minimum:${formatBounds.minimum}`]
      : [
          schema.minimum !== undefined ? `${minimumKeyword}:${schema.minimum}` : undefined,
          typeof schema.exclusiveMinimum === 'number'
            ? `exclusiveMinimum:${schema.exclusiveMinimum}`
            : undefined,
        ]),
    ...(isUpperFromFormat
      ? [`maximum:${formatBounds.maximum}`]
      : [
          schema.maximum !== undefined ? `${maximumKeyword}:${schema.maximum}` : undefined,
          typeof schema.exclusiveMaximum === 'number'
            ? `exclusiveMaximum:${schema.exclusiveMaximum}`
            : undefined,
        ]),
    schema.multipleOf !== undefined ? `multipleOf:${schema.multipleOf}` : undefined,
    errorMessageField,
    ...typeboxMetaOpts(schema),
    ...typeboxDefaultOpt(schema),
  ].filter((v) => v !== undefined)

  if (opts.length > 0) {
    return `Type.Number({${opts.join(',')}})`
  }
  return 'Type.Number()'
}
