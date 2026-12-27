import { isComposite } from '../../../guard/index.js'
import { enumLiteral } from '../../../helper/index.js'
import { typeboxDefaultOpt, typeboxMetaOpts, typeboxRefOpt } from '../../../helper/meta.js'
import type { JSONSchema } from '../../../parser/index.js'

export function _enum(schema: JSONSchema, ref?: string) {
  // A member is written as JSON holds it: a number stays a number, whatever the format.
  const lit = (v: unknown) => enumLiteral(v, false, (text) => JSON.stringify(text))

  // v3.0: x-enum-message overrides x-error-message for enum mismatch.
  const enumMessage = schema['x-enum-message']
  const errorMessage = enumMessage ?? schema['x-error-message']
  const metaOpts = [...typeboxRefOpt(ref), ...typeboxMetaOpts(schema), ...typeboxDefaultOpt(schema)]
  const optsParts = [
    errorMessage ? `errorMessage:${JSON.stringify(errorMessage)}` : undefined,
    ...metaOpts,
  ].filter((v) => v !== undefined)
  const optsTrailer = optsParts.length > 0 ? `,{${optsParts.join(',')}}` : ''
  if (!schema.enum || schema.enum.length === 0) {
    return optsParts.length > 0 ? `Type.Any({${optsParts.join(',')}})` : 'Type.Any()'
  }
  // `Type.Literal` takes a scalar alone. TypeBox compares the members of the keyword itself by
  // their content, as JSON Schema does (#742).
  if (schema.enum.some(isComposite)) {
    const values = JSON.stringify(schema.enum)
    const type = schema.enum.map((v) => JSON.stringify(v)).join('|')
    return `Type.Unsafe<${type}>({${[`enum:${values}`, ...optsParts].join(',')}})`
  }
  if (schema.enum.length === 1) {
    return schema.enum[0] === null
      ? `Type.Null(${optsParts.length > 0 ? `{${optsParts.join(',')}}` : ''})`
      : `Type.Literal(${lit(schema.enum[0])}${optsTrailer})`
  }
  // TypeBox v1's `TLiteralValue` excludes `null` (string | number | boolean | bigint only), so
  // a `null` member is `Type.Null()`, not `Type.Literal(null)`.
  const members = schema.enum.map((v) => (v === null ? 'Type.Null()' : `Type.Literal(${lit(v)})`))
  return `Type.Union([${members.join(',')}]${optsTrailer})`
}
