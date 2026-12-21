import { bigintBounds } from '../../../helper/bigint.js'
import { typeboxNumericOptions } from '../../../helper/index.js'
import { typeboxDefaultOpt, typeboxMetaOpts, typeboxRefOpt } from '../../../helper/meta.js'
import type { JSONSchema } from '../../../parser/index.js'

// `Type.BigInt` takes its bounds as numbers, which keeps the schema serializable where a
// bigint literal makes `JSON.stringify` throw. It carries no `default` (`typeboxDefaultOpt`):
// `Value.Default` would put a number in as written, which the check rejects, and a bigint
// literal would not serialize. `Value.Create` runs `BigInt()` on a lower bound and the check
// runs `BigInt(value) % BigInt(multipleOf)`, so both are made integers first (`bigintBounds`).
export function integer(schema: JSONSchema, ref?: string) {
  const bigint = schema.format === 'bigint' ? bigintBounds(schema) : undefined
  // The options stay numbers, so a divisor a number cannot hold exactly is left out here,
  // and a `multipleOf` the bigint branch leaves out takes its message with it.
  const bigintMultipleOf = typeof bigint?.multipleOf === 'number' ? bigint.multipleOf : undefined
  const multipleOfMessage =
    bigint === undefined
      ? schema['x-multipleOf-message']
      : bigintMultipleOf === undefined
        ? undefined
        : bigint['x-multipleOf-message']
  const { minimumKeyword, maximumKeyword, errorMessageField, numberBounds } = typeboxNumericOptions(
    schema,
    'integer',
    multipleOfMessage,
  )
  const metaOpts = [...typeboxMetaOpts(schema), ...typeboxDefaultOpt(schema)]

  if (bigint !== undefined) {
    const opts = [
      ...typeboxRefOpt(ref),
      bigint.minimum !== undefined ? `${minimumKeyword}:${bigint.minimum}` : undefined,
      typeof bigint.exclusiveMinimum === 'number'
        ? `exclusiveMinimum:${bigint.exclusiveMinimum}`
        : undefined,
      bigint.maximum !== undefined ? `${maximumKeyword}:${bigint.maximum}` : undefined,
      typeof bigint.exclusiveMaximum === 'number'
        ? `exclusiveMaximum:${bigint.exclusiveMaximum}`
        : undefined,
      bigintMultipleOf === undefined ? undefined : `multipleOf:${BigInt(bigintMultipleOf)}`,
      errorMessageField,
      ...metaOpts,
    ].filter((v) => v !== undefined)

    if (opts.length > 0) return `Type.BigInt({${opts.join(',')}})`
    return 'Type.BigInt()'
  }

  const opts = [...typeboxRefOpt(ref), ...numberBounds, errorMessageField, ...metaOpts].filter(
    (v) => v !== undefined,
  )

  if (opts.length > 0) {
    return `Type.Integer({${opts.join(',')}})`
  }
  return 'Type.Integer()'
}
