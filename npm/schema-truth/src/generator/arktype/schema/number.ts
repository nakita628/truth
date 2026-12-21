import {
  nonEmptyMessage,
  rangeConstraints,
  numericConstraints,
  hasPerKeywordMessage,
  usesExponent,
  methodChain,
  constraintDefinition,
  numericNarrows,
  fractionalStepNarrow,
} from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'

/**
 * The ArkType definition of a number node: the `number` keyword with its comparators,
 * `float` / `float32` carrying its range. Bounds with messages of their own become a
 * `.narrow()` chain instead.
 */
export function number(schema: JSONSchema) {
  const errorMessage = nonEmptyMessage(schema['x-error-message']) ?? schema['x-required-message']
  const describe = errorMessage ? `.describe(${JSON.stringify(errorMessage)})` : ''
  const isFloat32 = schema.format === 'float' || schema.format === 'float32'
  const range = rangeConstraints(isFloat32 ? 'float32' : undefined)
  const constraints = [...range, ...numericConstraints(schema)]
  if (hasPerKeywordMessage(schema)) {
    const base = usesExponent(range)
      ? methodChain('number', range)
      : `type(${constraintDefinition('number', range)})`
    // The required message is not why a bound fails, so only `x-error-message` stands in.
    return `${base}${numericNarrows(schema, schema['x-error-message'])}${describe}`
  }
  // The required message is not a reason a step fails, so only `x-error-message` stands in.
  const step = fractionalStepNarrow(schema, schema['x-error-message'])
  if (usesExponent(constraints)) return `${methodChain('number', constraints)}${step}${describe}`
  const definition = constraintDefinition('number', constraints)
  if (errorMessage || step) return `type(${definition})${step}${describe}`
  return definition
}
