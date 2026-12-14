import { NUMBER_RANGES } from '../../constants/index.js'
import {
  fractionalMultipleOfTest,
  integerWirePattern,
  isFractionalStep,
  numberWirePattern,
} from '../../helper/index.js'
import type { JSONSchema } from '../../parser/index.js'

/** One numeric comparator. `value` is the source literal, which may be exponent notation. */
export type NumericBound = {
  readonly op: '>=' | '>' | '<=' | '<' | '%'
  readonly value: string
}

/**
 * The comparators of a numeric node: `>= 1`, `< 5`, `% 2`. A 2020-12 numeric
 * `exclusiveMinimum` beside `minimum` is a bound of its own, and only the stricter of the
 * two is emitted: it says as much as both, and ArkType throws on a definition whose
 * bounds leave no value (`number >= 0 & number > 10 & number <= 5`) when it is loaded.
 */
export function numericConstraints(schema: JSONSchema) {
  const minimum =
    typeof schema.exclusiveMinimum === 'number' &&
    (schema.minimum === undefined || schema.exclusiveMinimum >= schema.minimum)
      ? ({ op: '>', value: String(schema.exclusiveMinimum) } as const)
      : schema.minimum === undefined
        ? undefined
        : ({
            op: schema.exclusiveMinimum === true ? '>' : '>=',
            value: String(schema.minimum),
          } as const)
  const maximum =
    typeof schema.exclusiveMaximum === 'number' &&
    (schema.maximum === undefined || schema.exclusiveMaximum <= schema.maximum)
      ? ({ op: '<', value: String(schema.exclusiveMaximum) } as const)
      : schema.maximum === undefined
        ? undefined
        : ({
            op: schema.exclusiveMaximum === true ? '<' : '<=',
            value: String(schema.maximum),
          } as const)
  // ArkType's `%` takes an integer divisor only, so a fractional step is a narrow instead
  // (`fractionalStepNarrow`, #294).
  const multipleOf =
    schema.multipleOf !== undefined && !isFractionalStep(schema.multipleOf)
      ? ({ op: '%', value: String(schema.multipleOf) } as const)
      : undefined
  return [minimum, maximum, multipleOf].filter((bound) => bound !== undefined)
}

/** The range comparators of a fixed-width numeric `format`, if it has one. */
export function rangeConstraints(format: string | undefined) {
  const range = format === undefined ? undefined : NUMBER_RANGES[format]
  if (range === undefined) return []
  return [
    { op: '>=', value: range.minimum },
    { op: '<=', value: range.maximum },
  ] as const
}

/**
 * A numeric keyword with its comparators as one quoted definition:
 * `"number.integer >= 1 & number.integer <= 5"`. One definition, not an `.and()` chain
 * of them, so a morph can validate its output against it with `.to()`.
 */
export function constraintDefinition(base: string, bounds: readonly NumericBound[]) {
  if (bounds.length === 0) return `"${base}"`
  return `"${bounds.map((bound) => `${base} ${bound.op} ${bound.value}`).join(' & ')}"`
}

/** Whether a bound's literal is exponent notation, which the ArkType string parser rejects. */
export function usesExponent(bounds: readonly NumericBound[]) {
  return bounds.some((bound) => /[eE]/.test(bound.value))
}

/**
 * Bounds as methods on `type("number")`: a JavaScript number literal, so `1e+21` and the
 * float32 limits never enter the string parser.
 */
export function methodChain(base: string, bounds: readonly NumericBound[]) {
  return `type("${base}")${bounds.map(boundMethod).join('')}`
}

/** A message, with an empty one read as none, as `hasPerKeywordMessage` reads it (#341). */
export function nonEmptyMessage(text: string | undefined) {
  return text === '' ? undefined : text
}

/**
 * The callback of a `.narrow(...)`: `test` over `param`, failing with the schema's
 * `message` when it gives one, else with ArkType's own error for the keyword (`own`, the
 * argument of `ctx.reject`: `{ code: "min", rule: 5 }` reads "must be at least 5"), else
 * as a bare predicate, which ArkType reports in its own words. The generator writes no
 * sentence of its own (#595).
 */
export function narrowOr(
  param: string,
  test: string,
  message: string | undefined,
  own?: string,
  callback: (params: string, body: string) => string = (params, body) => `${params} => ${body}`,
) {
  if (message !== undefined) {
    return callback(`(${param}, ctx)`, `${test} || ctx.mustBe(${JSON.stringify(message)})`)
  }
  return own === undefined
    ? callback(`(${param})`, test)
    : callback(`(${param}, ctx)`, `${test} || ctx.reject(${own})`)
}

/**
 * The `.narrow(...)` chain of a numeric node whose bounds carry their own messages: the
 * DSL has no message slot, so each keyword becomes a predicate with `ctx.mustBe`.
 */
export function numericNarrows(schema: JSONSchema, nodeMessage: string | undefined) {
  // `ctx.mustBe` writes "must be " ahead of the default, so the default names only the
  // requirement, as ArkType's own messages do (#326).
  const minMessage = nonEmptyMessage(schema['x-minimum-message'])
  const maxMessage = nonEmptyMessage(schema['x-maximum-message'])
  const exclusiveMinimumMessage = nonEmptyMessage(schema['x-exclusiveMinimum-message'])
  const exclusiveMaximumMessage = nonEmptyMessage(schema['x-exclusiveMaximum-message'])
  const multipleOfMessage = nonEmptyMessage(schema['x-multipleOf-message'])
  const errorMessage = nonEmptyMessage(nodeMessage)
  const narrows: string[] = []
  if (schema.minimum !== undefined && schema.exclusiveMinimum !== true) {
    narrows.push(
      `.narrow(${narrowOr('data', `data >= ${schema.minimum}`, minMessage ?? errorMessage, `{ code: "min", rule: ${schema.minimum} }`)})`,
    )
  }
  if (schema.exclusiveMinimum === true && schema.minimum !== undefined) {
    narrows.push(
      `.narrow(${narrowOr('data', `data > ${schema.minimum}`, exclusiveMinimumMessage ?? errorMessage, `{ code: "min", rule: ${schema.minimum}, exclusive: true }`)})`,
    )
  }
  if (typeof schema.exclusiveMinimum === 'number') {
    narrows.push(
      `.narrow(${narrowOr('data', `data > ${schema.exclusiveMinimum}`, exclusiveMinimumMessage ?? errorMessage, `{ code: "min", rule: ${schema.exclusiveMinimum}, exclusive: true }`)})`,
    )
  }
  if (schema.maximum !== undefined && schema.exclusiveMaximum !== true) {
    narrows.push(
      `.narrow(${narrowOr('data', `data <= ${schema.maximum}`, maxMessage ?? errorMessage, `{ code: "max", rule: ${schema.maximum} }`)})`,
    )
  }
  if (schema.exclusiveMaximum === true && schema.maximum !== undefined) {
    narrows.push(
      `.narrow(${narrowOr('data', `data < ${schema.maximum}`, exclusiveMaximumMessage ?? errorMessage, `{ code: "max", rule: ${schema.maximum}, exclusive: true }`)})`,
    )
  }
  if (typeof schema.exclusiveMaximum === 'number') {
    narrows.push(
      `.narrow(${narrowOr('data', `data < ${schema.exclusiveMaximum}`, exclusiveMaximumMessage ?? errorMessage, `{ code: "max", rule: ${schema.exclusiveMaximum}, exclusive: true }`)})`,
    )
  }
  if (schema.multipleOf !== undefined) {
    const msg = multipleOfMessage ?? errorMessage
    const step = schema.multipleOf
    const test = isFractionalStep(step)
      ? fractionalMultipleOfTest('data', step)
      : `data % ${String(step)} === 0`
    narrows.push(
      `.narrow(${narrowOr('data', test, msg, `{ code: "divisor", rule: ${String(step)} }`)})`,
    )
  }
  return narrows.join('')
}

/**
 * The narrow holding a number to a fractional `multipleOf`, which the comparators leave
 * out: ArkType's `%` takes an integer divisor only, and a remainder test rejects `0.3`
 * for a step of `0.1` (#294).
 */
export function fractionalStepNarrow(schema: JSONSchema, errorMessage: string | undefined) {
  if (!isFractionalStep(schema.multipleOf)) return ''
  return `.narrow(${narrowOr('data', fractionalMultipleOfTest('data', schema.multipleOf), nonEmptyMessage(errorMessage), `{ code: "divisor", rule: ${String(schema.multipleOf)} }`)})`
}

/** Whether any bound of a numeric node carries a message of its own. */
export function hasPerKeywordMessage(schema: JSONSchema) {
  // `.some(Boolean)`, not `??`: an empty message is no message, and the branch it
  // guards would emit `ctx.mustBe('')`.
  return [
    schema['x-minimum-message'],
    schema['x-maximum-message'],
    schema['x-exclusiveMinimum-message'],
    schema['x-exclusiveMaximum-message'],
    schema['x-multipleOf-message'],
  ].some(Boolean)
}

/**
 * A morph reading wire text into a number. The text has to match the integer or JSON
 * number grammar before `Number` sees it: `Number` accepts `""`, `" "`, `"0x10"` and,
 * for an integer, `"1e3"`.
 */
export function numberMorph(guard: 'isFinite' | 'isSafeInteger', expected: string) {
  const pattern = guard === 'isSafeInteger' ? integerWirePattern() : numberWirePattern()
  return `type("string").pipe((data, ctx) => { const value = ${pattern}.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.${guard}(value) ? value : ctx.error(${JSON.stringify(expected)}) })`
}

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

function boundMethod(bound: NumericBound) {
  const name =
    bound.op === '>='
      ? 'atLeast'
      : bound.op === '>'
        ? 'moreThan'
        : bound.op === '<='
          ? 'atMost'
          : bound.op === '<'
            ? 'lessThan'
            : 'divisibleBy'
  return `.${name}(${bound.value})`
}
