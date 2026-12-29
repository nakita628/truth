import { INTEGER_TEXT_PATTERN, NUMBER_RANGES } from '../constants/index.js'
import type { JSONSchema } from '../parser/index.js'
import { ownValue } from '../utils/index.js'
import { isTypelessMember } from './all-of.js'
import type { BigintSchema } from './bigint.js'
import { regexSource } from './format.js'
import { valibotErrorPart } from './message.js'
import { serializeJSValue } from './meta.js'
import { isFractionalStep, isBinaryExactStep, fractionalMultipleOfTest } from './multiple-of.js'
import { examplesOf } from './schema.js'

/**
 * The pipe that reads a 64-bit integer into a bigint ahead of its checks. On the string
 * wire the text is a sign and digits; in a JSON body the value is a bigint, a safe-integer
 * number, or the string of digits that is the only lossless way to carry a larger one.
 */
export function valibotInt64Input(isWire: boolean, baseErrorArg = '') {
  const digits = regexSource(INTEGER_TEXT_PATTERN)
  if (isWire) {
    return [
      `v.string(${baseErrorArg})`,
      `v.regex(${digits})`,
      'v.transform((input)=>globalThis.BigInt(input))',
    ]
  }
  return [
    `v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(${digits}))]${baseErrorArg ? `,${baseErrorArg}` : ''})`,
    'v.transform((input)=>globalThis.BigInt(input))',
  ]
}

/** The `v.minValue` / `v.maxValue` / `v.gtValue` / `v.ltValue` / `v.multipleOf` actions of a numeric node. */
export function valibotNumberActions(
  schema: BigintSchema,
  lit: (n: number | bigint) => string = (n) => `${n}`,
) {
  // A keyword with no message of its own reports the node's, as in the other targets (#358).
  const nodeMessage = schema['x-error-message']
  const minimumMessage = schema['x-minimum-message'] ?? nodeMessage
  const minErrorPart = valibotErrorPart(minimumMessage)
  const maximumMessage = schema['x-maximum-message'] ?? nodeMessage
  const maxErrorPart = valibotErrorPart(maximumMessage)
  // v3.0: x-exclusiveMin/Max-message for valibot's gtValue / ltValue
  const exMinMessage = schema['x-exclusiveMinimum-message'] ?? nodeMessage
  const exMinErrorPart = valibotErrorPart(exMinMessage)
  const exMaxMessage = schema['x-exclusiveMaximum-message'] ?? nodeMessage
  const exMaxErrorPart = valibotErrorPart(exMaxMessage)
  const multipleOfMessage = schema['x-multipleOf-message'] ?? nodeMessage
  const multipleOfErrorPart = valibotErrorPart(multipleOfMessage)
  const minimum = (() => {
    if (schema.minimum !== undefined) {
      return schema.exclusiveMinimum === true
        ? `v.gtValue(${lit(schema.minimum)}${exMinErrorPart})`
        : `v.minValue(${lit(schema.minimum)}${minErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMinimum` is a bound of its own, checked beside `minimum`.
  const exclusiveMinimum =
    typeof schema.exclusiveMinimum === 'number'
      ? `v.gtValue(${lit(schema.exclusiveMinimum)}${exMinErrorPart})`
      : undefined
  const maximum = (() => {
    if (schema.maximum !== undefined) {
      return schema.exclusiveMaximum === true
        ? `v.ltValue(${lit(schema.maximum)}${exMaxErrorPart})`
        : `v.maxValue(${lit(schema.maximum)}${maxErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMaximum` is a bound of its own, checked beside `maximum`.
  const exclusiveMaximum =
    typeof schema.exclusiveMaximum === 'number'
      ? `v.ltValue(${lit(schema.exclusiveMaximum)}${exMaxErrorPart})`
      : undefined
  // `v.multipleOf` takes a plain remainder, which rejects `0.3` for a step of `0.1`, so a
  // fractional step binary does not hold exactly is a float-tolerant check instead (#294).
  const multipleOf =
    schema.multipleOf === undefined
      ? undefined
      : isFractionalStep(schema.multipleOf) && !isBinaryExactStep(schema.multipleOf)
        ? `v.check((input)=>${fractionalMultipleOfTest('input', schema.multipleOf)}${multipleOfErrorPart === '' ? valibotErrorPart(`Invalid multiple: Expected a multiple of ${schema.multipleOf}`) : multipleOfErrorPart})`
        : `v.multipleOf(${lit(schema.multipleOf)}${multipleOfErrorPart})`
  return [minimum, exclusiveMinimum, maximum, exclusiveMaximum, multipleOf].filter(
    (v) => v !== undefined,
  )
}

/** The `v.minValue` / `v.maxValue` pair of a fixed-width numeric `format`, if it has one. */
export function valibotRangeActions(format: string | undefined) {
  const range = format === undefined ? undefined : ownValue(NUMBER_RANGES, format)
  if (range === undefined) return []
  return [`v.minValue(${range.minimum})`, `v.maxValue(${range.maximum})`]
}

/**
 * The `v.metadata` that documents wire text as the number it is read into. A JSON Schema
 * converter that describes the input side (`@valibot/to-json-schema` with
 * `typeMode: 'input'`) stops at the pipe's `v.transform`, so without it the parameter is a
 * `string` with a `pattern`; the metadata gives it the spec's `type` and bounds back. An
 * exclusive bound is the number draft-07 and 2020-12 write, the converter's default target;
 * OpenAPI 3.0's boolean form is not followed.
 */
export function valibotWireNumberMetadata(
  kind: 'integer' | 'number',
  schema: JSONSchema,
  values?: readonly unknown[],
) {
  const isExclusiveMinimum = schema.exclusiveMinimum === true
  const isExclusiveMaximum = schema.exclusiveMaximum === true
  const exclusiveMinimum = isExclusiveMinimum ? schema.minimum : schema.exclusiveMinimum
  const exclusiveMaximum = isExclusiveMaximum ? schema.maximum : schema.exclusiveMaximum
  // The range of a fixed-width `format` is a bound the pipe checks as well, so the tighter
  // of it and the spec's own inclusive bound is the one documented.
  const isFloat32 = schema.format === 'float' || schema.format === 'float32'
  const range =
    kind === 'number'
      ? isFloat32
        ? NUMBER_RANGES.float32
        : undefined
      : schema.format === 'int32' || schema.format === 'uint32'
        ? NUMBER_RANGES[schema.format]
        : undefined
  const minimums = [
    ...(schema.minimum !== undefined && !isExclusiveMinimum ? [schema.minimum] : []),
    ...(range === undefined ? [] : [Number(range.minimum)]),
  ]
  const maximums = [
    ...(schema.maximum !== undefined && !isExclusiveMaximum ? [schema.maximum] : []),
    ...(range === undefined ? [] : [Number(range.maximum)]),
  ]
  const examples = examplesOf(schema)
  const entries = [
    `type:'${kind}'`,
    ...(typeof schema.format === 'string' ? [`format:${JSON.stringify(schema.format)}`] : []),
    ...(values === undefined ? [] : [`enum:${JSON.stringify(values)}`]),
    ...(minimums.length > 0 ? [`minimum:${Math.max(...minimums)}`] : []),
    ...(typeof exclusiveMinimum === 'number' ? [`exclusiveMinimum:${exclusiveMinimum}`] : []),
    ...(maximums.length > 0 ? [`maximum:${Math.min(...maximums)}`] : []),
    ...(typeof exclusiveMaximum === 'number' ? [`exclusiveMaximum:${exclusiveMaximum}`] : []),
    ...(schema.multipleOf !== undefined ? [`multipleOf:${JSON.stringify(schema.multipleOf)}`] : []),
    // The pipe's own `v.description` / `v.metadata` come after the transform, where the
    // converter no longer reads, so they are documented here too.
    ...(schema.description === undefined
      ? []
      : [`description:${JSON.stringify(schema.description)}`]),
    ...(examples === undefined ? [] : [`examples:${serializeJSValue(examples)}`]),
    ...(schema.deprecated === undefined ? [] : [`deprecated:${JSON.stringify(schema.deprecated)}`]),
  ]
  return `v.metadata({${entries.join(',')}})`
}

/**
 * `code`, the member `member` of an intersection, built on `v.unknown()` in place of `v.any()`
 * where the member says nothing of the value's type (`isTypelessMember`), and typed as
 * `v.GenericSchema<unknown>` where a wrapper stands around it (`v.nullable`). TypeScript reads
 * `T & any` as `any`, so the intersection gave its type up for any keyword checked beside a
 * combinator or a `$ref`; `T & unknown` is `T` (#847).
 */
export function valibotIntersectionMember(code: string, member: JSONSchema | undefined) {
  if (member === undefined || !isTypelessMember(member)) return code
  if (code === 'v.any()') return 'v.unknown()'
  const checked = 'v.pipe(v.any(),'
  if (code.startsWith(checked)) return `v.pipe(v.unknown(),${code.slice(checked.length)}`
  // A `not` is a custom schema of `unknown` already.
  if (code.startsWith('v.custom<unknown>(')) return code
  return `${code} as v.GenericSchema<unknown>`
}
