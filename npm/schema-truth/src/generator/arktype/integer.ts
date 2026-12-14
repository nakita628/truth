import { INTEGER_TEXT_PATTERN, NUMBER_RANGES } from '../../constants/index.js'
import { bigintBounds, bigintCall, bigintLiteral } from '../../helper/bigint.js'
import type { BigintSchema } from '../../helper/bigint.js'
import { regexSource } from '../../helper/format.js'
import type { JSONSchema } from '../../parser/index.js'
import {
  constraintDefinition,
  fractionalStepNarrow,
  narrowOr,
  hasPerKeywordMessage,
  nonEmptyMessage,
  methodChain,
  numericConstraints,
  numericNarrows,
  rangeConstraints,
  usesExponent,
} from './number.js'

/** Whether a node is a 64-bit integer: a value beyond 2^53 that is read as a bigint. */
export function isInt64(schema: JSONSchema) {
  return schema.format === 'int64' || schema.format === 'uint64'
}

/**
 * A morph reading a 64-bit integer into a bigint. On the string wire the text is a sign
 * and digits; in a JSON body the value is a bigint, a safe-integer number, or the string
 * of digits that is the only lossless way to carry a larger one.
 */
export function bigintMorph(isWire: boolean) {
  const digits = regexSource(INTEGER_TEXT_PATTERN)
  if (isWire) {
    return `type("string").pipe((data, ctx) => (${digits}.test(data) ? globalThis.BigInt(data) : ctx.error("an integer")))`
  }
  return `type("bigint | number.integer").or(${digits}).pipe((data) => globalThis.BigInt(data))`
}

/**
 * The argument of `ctx.reject` for a bigint bound. ArkType's own bound errors take a number
 * as their `rule`, so a bound past the safe integers, which a number cannot spell, has none
 * and is a bare predicate.
 */
function rejection(code: 'min' | 'max' | 'divisor', value: number | bigint, exclusive = false) {
  return Number.isSafeInteger(Number(value))
    ? `{ code: "${code}", rule: ${Number(value)}${exclusive ? ', exclusive: true' : ''} }`
    : undefined
}

/**
 * The `.narrow(...)` chain holding a bigint within its bounds: ArkType's DSL has no
 * bigint comparators, so each is a predicate that fails with ArkType's own bound error.
 */
function bigintNarrows(schema: BigintSchema, lit: (n: number | bigint) => string) {
  const range = schema.format === undefined ? undefined : NUMBER_RANGES[schema.format]
  // Each bound reads its own message, else `x-error-message`, else the default (#344).
  const errorMessage = nonEmptyMessage(schema['x-error-message'])
  const messageOf = (own: string | undefined) => nonEmptyMessage(own) ?? errorMessage
  const bound = (
    operator: '>' | '>=' | '<' | '<=',
    value: number | bigint,
    message: string | undefined,
  ) =>
    `.narrow(${narrowOr('data', `data ${operator} ${lit(value)}`, messageOf(message), rejection(operator.startsWith('>') ? 'min' : 'max', value, operator.length === 1))})`
  const minimumMessage = schema['x-minimum-message']
  const maximumMessage = schema['x-maximum-message']
  const exclusiveMinimumMessage = schema['x-exclusiveMinimum-message']
  const exclusiveMaximumMessage = schema['x-exclusiveMaximum-message']
  const narrows = [
    range === undefined
      ? undefined
      : `.narrow(${narrowOr('data', `(data >= ${range.minimum} && data <= ${range.maximum})`, errorMessage)})`,
    schema.minimum === undefined
      ? undefined
      : schema.exclusiveMinimum === true
        ? bound('>', schema.minimum, exclusiveMinimumMessage)
        : bound('>=', schema.minimum, minimumMessage),
    typeof schema.exclusiveMinimum === 'number'
      ? bound('>', schema.exclusiveMinimum, exclusiveMinimumMessage)
      : undefined,
    schema.maximum === undefined
      ? undefined
      : schema.exclusiveMaximum === true
        ? bound('<', schema.maximum, exclusiveMaximumMessage)
        : bound('<=', schema.maximum, maximumMessage),
    typeof schema.exclusiveMaximum === 'number'
      ? bound('<', schema.exclusiveMaximum, exclusiveMaximumMessage)
      : undefined,
    schema.multipleOf === undefined
      ? undefined
      : `.narrow(${narrowOr('data', `data % ${lit(schema.multipleOf)} === 0n`, messageOf(schema['x-multipleOf-message']), rejection('divisor', schema.multipleOf))})`,
  ].filter((v) => v !== undefined)
  return narrows.join('')
}

/**
 * The ArkType definition of an integer node: the `number.integer` keyword with its
 * comparators, `int32` / `uint32` carrying their range. `int64` / `uint64` are bigints
 * wherever they come from, and `bigint` is one too; their bounds are narrows.
 */
export function integer(schema: JSONSchema, options?: { readonly wire?: boolean }) {
  const errorMessage = nonEmptyMessage(schema['x-error-message']) ?? schema['x-required-message']
  const describe = errorMessage ? `.describe(${JSON.stringify(errorMessage)})` : ''

  if (schema.format === 'bigint') {
    const narrows = bigintNarrows(bigintBounds(schema), bigintCall)
    const base =
      options?.wire === true
        ? bigintMorph(true)
        : narrows || errorMessage
          ? 'type("bigint")'
          : '"bigint"'
    return `${base}${narrows}${describe}`
  }
  if (isInt64(schema)) {
    return `${bigintMorph(options?.wire === true)}${bigintNarrows(bigintBounds(schema), bigintLiteral)}${describe}`
  }

  const range = rangeConstraints(schema.format)
  const constraints = [...range, ...numericConstraints(schema)]
  if (hasPerKeywordMessage(schema)) {
    const base = usesExponent(range)
      ? methodChain('number.integer', range)
      : `type(${constraintDefinition('number.integer', range)})`
    // The required message is not why a bound fails, so only `x-error-message` stands in.
    return `${base}${numericNarrows(schema, schema['x-error-message'])}${describe}`
  }
  // The required message is not a reason a step fails, so only `x-error-message` stands in.
  const step = fractionalStepNarrow(schema, schema['x-error-message'])
  if (usesExponent(constraints)) {
    return `${methodChain('number.integer', constraints)}${step}${describe}`
  }
  const definition = constraintDefinition('number.integer', constraints)
  if (errorMessage || step) return `type(${definition})${step}${describe}`
  return definition
}
