import { NUMBER_RANGES } from '../../../constants/index.js'
import { isInt64 } from '../../../guard/index.js'
import { bigintBounds, bigintCall, bigintLiteral } from '../../../helper/bigint.js'
import type { BigintSchema } from '../../../helper/bigint.js'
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
  bigintMorph,
} from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { ownValue } from '../../../utils/index.js'

/**
 * The ArkType definition of an integer node: the `number.integer` keyword with its
 * comparators, `int32` / `uint32` carrying their range. `int64` / `uint64` are bigints
 * wherever they come from, and `bigint` is one too; their bounds are narrows.
 */
export function integer(schema: JSONSchema, options?: { readonly wire?: boolean }) {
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
  function bigintNarrows(bounded: BigintSchema, lit: (n: number | bigint) => string) {
    const range = bounded.format === undefined ? undefined : ownValue(NUMBER_RANGES, bounded.format)
    // Each bound reads its own message, else `x-error-message`, else the default (#344).
    const errorMessage = nonEmptyMessage(bounded['x-error-message'])
    const messageOf = (own: string | undefined) => nonEmptyMessage(own) ?? errorMessage
    const bound = (
      operator: '>' | '>=' | '<' | '<=',
      value: number | bigint,
      message: string | undefined,
    ) =>
      `.narrow(${narrowOr('data', `data ${operator} ${lit(value)}`, messageOf(message), rejection(operator.startsWith('>') ? 'min' : 'max', value, operator.length === 1))})`
    const minimumMessage = bounded['x-minimum-message']
    const maximumMessage = bounded['x-maximum-message']
    const exclusiveMinimumMessage = bounded['x-exclusiveMinimum-message']
    const exclusiveMaximumMessage = bounded['x-exclusiveMaximum-message']
    const narrows = [
      range === undefined
        ? undefined
        : `.narrow(${narrowOr('data', `(data >= ${range.minimum} && data <= ${range.maximum})`, errorMessage)})`,
      bounded.minimum === undefined
        ? undefined
        : bounded.exclusiveMinimum === true
          ? bound('>', bounded.minimum, exclusiveMinimumMessage)
          : bound('>=', bounded.minimum, minimumMessage),
      typeof bounded.exclusiveMinimum === 'number'
        ? bound('>', bounded.exclusiveMinimum, exclusiveMinimumMessage)
        : undefined,
      bounded.maximum === undefined
        ? undefined
        : bounded.exclusiveMaximum === true
          ? bound('<', bounded.maximum, exclusiveMaximumMessage)
          : bound('<=', bounded.maximum, maximumMessage),
      typeof bounded.exclusiveMaximum === 'number'
        ? bound('<', bounded.exclusiveMaximum, exclusiveMaximumMessage)
        : undefined,
      bounded.multipleOf === undefined
        ? undefined
        : `.narrow(${narrowOr('data', `data % ${lit(bounded.multipleOf)} === 0n`, messageOf(bounded['x-multipleOf-message']), rejection('divisor', bounded.multipleOf))})`,
    ].filter((v) => v !== undefined)
    return narrows.join('')
  }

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
