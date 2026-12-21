import { typeboxNumericOptions } from '../../../helper/index.js'
import { typeboxDefaultOpt, typeboxMetaOpts, typeboxRefOpt } from '../../../helper/meta.js'
import type { JSONSchema } from '../../../parser/index.js'

export function number(schema: JSONSchema, ref?: string) {
  const { errorMessageField, numberBounds } = typeboxNumericOptions(
    schema,
    'number',
    schema['x-multipleOf-message'],
  )
  const opts = [
    ...typeboxRefOpt(ref),
    ...numberBounds,
    errorMessageField,
    ...typeboxMetaOpts(schema),
    ...typeboxDefaultOpt(schema),
  ].filter((v) => v !== undefined)

  if (opts.length > 0) {
    return `Type.Number({${opts.join(',')}})`
  }
  return 'Type.Number()'
}
