import { NUMBER_RANGES } from '../constants/index.js'
import type { TypeboxOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { isTypelessMember } from './all-of.js'

/**
 * Options for a nested TypeBox node: the same as `options` but without a
 * host `ref`, so only the outermost factory of a declaration receives it.
 */
export function nestedTypeboxOptions(options?: TypeboxOptions) {
  if (options === undefined) return undefined
  return {
    ...(options.openapi !== undefined && { openapi: options.openapi }),
    ...(options.readonly !== undefined && { readonly: options.readonly }),
    ...(options.paramIn !== undefined && { paramIn: options.paramIn }),
    ...(options.constNames !== undefined && { constNames: options.constNames }),
    ...(options.cyclicRefs !== undefined && { cyclicRefs: options.cyclicRefs }),
    ...(options.definitions !== undefined && { definitions: options.definitions }),
    ...(options.unsafeCodeExtensions !== undefined && {
      unsafeCodeExtensions: options.unsafeCodeExtensions,
    }),
  }
}

/**
 * The bounds a fixed-width format (`int32` / `uint32` for an integer, `float` / `float32`
 * for a number) adds to a node, as the literals to emit: each is left out when the node's
 * own bound on that side is already as tight, so the tighter of the two applies.
 */
export function fixedWidthBounds(schema: JSONSchema, kind: 'integer' | 'number') {
  const { format, minimum, maximum, exclusiveMinimum, exclusiveMaximum } = schema
  const range =
    kind === 'integer'
      ? format === 'int32' || format === 'uint32'
        ? NUMBER_RANGES[format]
        : undefined
      : format === 'float' || format === 'float32'
        ? NUMBER_RANGES.float32
        : undefined
  if (range === undefined) return {}
  const lowerBounds = [
    ...(minimum === undefined ? [] : [minimum]),
    ...(typeof exclusiveMinimum === 'number' ? [exclusiveMinimum] : []),
  ]
  const upperBounds = [
    ...(maximum === undefined ? [] : [maximum]),
    ...(typeof exclusiveMaximum === 'number' ? [exclusiveMaximum] : []),
  ]
  // TypeBox's `Value.Create` starts at `minimum` and never reads `multipleOf`, so beside a
  // divisor each bound is the nearest multiple inside the range.
  const { multipleOf } = schema
  const step = typeof multipleOf === 'number' && multipleOf > 0 ? multipleOf : undefined
  const low =
    step === undefined ? range.minimum : String(Math.ceil(Number(range.minimum) / step) * step)
  const high =
    step === undefined ? range.maximum : String(Math.floor(Number(range.maximum) / step) * step)
  return {
    minimum: lowerBounds.some((bound) => bound >= Number(range.minimum)) ? undefined : low,
    maximum: upperBounds.some((bound) => bound <= Number(range.maximum)) ? undefined : high,
  }
}

/**
 * What `Type.Integer`, `Type.Number` and `Type.BigInt` share: the keyword each bound is
 * written under, the bounds and `multipleOf` of a number, and the ajv-errors `errorMessage`
 * option. The message of `multipleOf` is the caller's, as a bigint that leaves the keyword
 * out takes its message with it.
 */
export function typeboxNumericOptions(
  schema: JSONSchema,
  kind: 'integer' | 'number',
  multipleOfMessage: string | undefined,
) {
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
  // A fixed-width format holds the value to its range too, as every other target does. Where
  // its bound is the tighter one, it is the only bound on that side: TypeBox's `Value.Create`
  // reads an `exclusiveMinimum` ahead of `minimum`, and a keyword's message would report the
  // format's range, which falls to `x-error-message` as on the string wire.
  const formatBounds = fixedWidthBounds(schema, kind)
  const isLowerFromFormat = formatBounds.minimum !== undefined
  const isUpperFromFormat = formatBounds.maximum !== undefined
  // ajv-errors `errorMessage` accepts two shapes:
  //   - string  → used as a single message for any validation failure
  //   - object  → per-keyword messages keyed by JSON Schema keyword
  // When only `x-error-message` is set we emit the string form (the
  // common case). Per-keyword messages flip us into object form, with
  // `x-error-message` joining as the catch-all under the ajv-errors `_`
  // convention.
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
  return {
    minimumKeyword,
    maximumKeyword,
    errorMessageField,
    /** The bounds and `multipleOf` of a `Type.Integer` / `Type.Number`; a bigint writes its own. */
    numberBounds: [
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
    ],
  }
}

/**
 * `code`, the member `member` of an intersection, typed `unknown` in place of `any` where the
 * member says nothing of the value's type (`isTypelessMember`): `Type.Unknown` for `Type.Any`,
 * `Type.Unsafe<unknown>` for `Type.Unsafe<any>`, and around any other code, such as a wrapper
 * (`Type.Readonly`, a nullable union). TypeScript reads `T & any` as `any`, so the intersection
 * gave its type up for any keyword checked beside a combinator or a `$ref`; `T & unknown` is
 * `T` (#847).
 */
export function typeboxIntersectionMember(code: string, member: JSONSchema | undefined) {
  if (member === undefined || !isTypelessMember(member)) return code
  const any = 'Type.Any('
  if (code.startsWith(any)) return `Type.Unknown(${code.slice(any.length)}`
  const checked = 'Type.Unsafe<any>('
  if (code.startsWith(checked)) return `Type.Unsafe<unknown>(${code.slice(checked.length)}`
  // A condition on a node with no type intersects any value with it.
  const conditioned = 'Type.Intersect([Type.Any(),'
  if (code.startsWith(conditioned)) {
    return `Type.Intersect([Type.Unknown(),${code.slice(conditioned.length)}`
  }
  return `Type.Unsafe<unknown>(${code})`
}
