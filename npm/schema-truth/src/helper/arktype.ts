import {
  NUMBER_RANGES,
  INTEGER_TEXT_PATTERN,
  INTEGER_WIRE_PATTERN,
  NUMBER_WIRE_PATTERN,
} from '../constants/index.js'
import { isQuoted, isStringWireLocation } from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import type { JSONSchema, JSONValue } from '../parser/index.js'
import { normalizeTypes, ownValue } from '../utils/index.js'
import { callbackReturn } from './arktype-wrap.js'
import { regexSource } from './format.js'
import { isFractionalStep, fractionalMultipleOfTest } from './multiple-of.js'
import { deepEqualExpression } from './value.js'

/** A type of the JSON `values` compared by content: ArkType's literals and `type.unit` are not. */
export function arktypeDeepEqual(values: readonly JSONValue[]) {
  const type = values.map((value) => JSON.stringify(value)).join('|')
  const test = values.map((value) => `(${deepEqualExpression(value, 'data')})`).join('||')
  return `type("unknown").narrow((data: unknown): data is ${type} => ${test})`
}

/** One numeric comparator. `value` is the source literal, which may be exponent notation. */
type NumericBound = {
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
  const range = format === undefined ? undefined : ownValue(NUMBER_RANGES, format)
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
  const pattern = regexSource(
    guard === 'isSafeInteger' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN,
  )
  return `type("string").pipe((data, ctx) => { const value = ${pattern}.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.${guard}(value) ? value : ctx.error(${JSON.stringify(expected)}) })`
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

/** A member of a string-DSL union that is one literal, and the same text as a JS literal. */
const DSL_LITERAL_PATTERN = /^(?:'[^'\\]*'|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?n?|true|false|null)$/u

/** Whether every member of a string-DSL union is a single literal `type.enumerated` takes. */
export function isDslLiteralUnion(members: readonly string[]) {
  return members.every((member) => DSL_LITERAL_PATTERN.test(member))
}

/**
 * A refusal of the object's key `keyExpression` (the callback's `key` by default), which
 * the error names (`zz must be removed`).
 */
export function rejectKey(expected: string, keyExpression = 'key') {
  // Relative, so a key under a property is reported under it (`foo.zz`).
  return `ctx.reject({relativePath:[${keyExpression}],expected:${expected},actual:""})`
}

/**
 * Compose a `.narrow(...)` argument with an optional error message.
 * - With message: `(data, ctx) => predicate || ctx.mustBe("msg")`
 * - Without message: `(data) => predicate`
 */
export function narrowPredicate(predicate: string, message?: string) {
  return message
    ? callbackReturn('(data, ctx)', `${predicate} || ctx.mustBe(${JSON.stringify(message)})`)
    : callbackReturn('(data)', predicate)
}

/** Own keys of every array or function, which a required key can name and still let one in. */
function isArrayOrFunctionKey(key: string) {
  // ArkType's required-key check also reads an inherited member (`map`, `bind`).
  return (
    key === 'length' ||
    key === 'name' ||
    key === 'prototype' ||
    /^\d+$/u.test(key) ||
    key in Array.prototype ||
    key in Function.prototype
  )
}

/**
 * The narrow that refuses arrays and functions, which ArkType's object domain holds (#168):
 * only for a node typed `object` (an untyped one holds every non-object as well), and not
 * when a required key they lack already rules them out. A parameter object is built from
 * text, never one. `Array` is read off `globalThis`, as a schema may be named `Array`.
 */
export function objectGuard(schema: JSONSchema, options: EmitOptions | undefined) {
  const types = Array.isArray(schema.type) ? schema.type : [schema.type]
  // A node that also takes an array (`type: ['object', 'array']`) keeps taking one.
  if (!types.includes('object') || types.includes('array')) return undefined
  if (isStringWireLocation(options?.paramIn)) return undefined
  if ((schema.required ?? []).some((key) => !isArrayOrFunctionKey(key))) return undefined
  return narrowPredicate(
    '!globalThis.Array.isArray(data) && typeof data !== "function"',
    nonEmptyMessage(schema['x-error-message']) ?? 'an object',
  )
}

/**
 * A member typed `object` and no other value type, which carries its own guard
 * (`['object', 'array']` takes arrays and carries none).
 */
function isTypedObjectMember(member: JSONSchema) {
  const types = normalizeTypes(member.type).filter((type) => type !== 'null')
  return types.length === 1 && types[0] === 'object'
}

/**
 * The guard as an intersection member of its own, for a node typed `object` whose fields sit
 * in untyped combinator members, which the object node never sees (#320). `undefined` when
 * the node takes no guard, or (in an intersection) a member is itself typed `object` and so
 * carries one.
 */
export function objectGuardMember(
  schema: JSONSchema,
  members: readonly JSONSchema[],
  isArktype: boolean,
  options: EmitOptions | undefined,
  isUnion = false,
) {
  // An untyped member has no `type` and no `$ref`: the node gives it its type. One member
  // typed `object` guards an intersection; a union lets an array in through any untyped
  // member, so it takes the guard whatever the other members are.
  if (!members.some((member) => member.type === undefined && member.$ref === undefined)) {
    return undefined
  }
  if (!isUnion && members.some(isTypedObjectMember)) return undefined
  // Only a node of no other value type: `['object', 'string']` takes a string. `null` (a
  // nullable node) joins outside this member, so the guard does not refuse it.
  const types = normalizeTypes(schema.type).filter((type) => type !== 'null')
  if (types.length !== 1 || types[0] !== 'object') return undefined
  const guard = objectGuard(schema, options)
  if (guard === undefined) return undefined
  return isArktype ? `["object",":",${guard}]` : `type("object").narrow(${guard})`
}

/** The ArkType keywords a definition may name besides a scope alias, by their first segment. */
const ARKTYPE_ROOT_KEYWORDS: ReadonlySet<string> = new Set([
  'bigint',
  'boolean',
  'false',
  'never',
  'null',
  'number',
  'object',
  'string',
  'symbol',
  'true',
  'undefined',
  'unknown',
])

/**
 * Whether `source` is a quoted definition that names ArkType keywords only (`"number.integer"`,
 * `"'a' | null"`), so no scope alias: its quoted literals are left out, and anything else
 * (an alias, a regex) counts as a name.
 */
export function isKeywordDefinition(source: string) {
  if (!isQuoted(source)) return false
  const names = source
    .slice(1, -1)
    .replaceAll(/'(?:[^'\\]|\\.)*'/gu, '')
    .match(/[^\s|&()[\]<>=,0-9.-][^\s|&()[\]<>=,]*/gu)
  return (names ?? []).every((name) => ARKTYPE_ROOT_KEYWORDS.has(name.split('.')[0] ?? name))
}
