import {
  INTEGER_TEXT_PATTERN,
  INTEGER_WIRE_PATTERN,
  NUMBER_WIRE_PATTERN,
} from '../constants/index.js'
import { isStringWireLocation } from '../guard/index.js'
import type { GenerateOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { hasNotBesideCombinator } from './additional-beside.js'
import type { BigintSchema } from './bigint.js'
import { regexSource } from './format.js'
import { effectErrorPart, effectError } from './message.js'
import { deepEqualExpression } from './value.js'

/**
 * A schema of JSON values compared by deep equality: `Schema.Literal` takes only a
 * primitive, so an object or array value is matched by a guard.
 */
export function deepEqualSchema(values: readonly unknown[]) {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- JSON.stringify returns undefined for undefined, a function or a symbol; lib.d.ts types it as string
  const type = values.map((v) => JSON.stringify(v) ?? 'null').join('|')
  const test = values.map((v) => `(${deepEqualExpression(v, 'input')})`).join('||')
  return `Schema.declare((input: unknown): input is ${type} => ${test})`
}

/**
 * The schema that reads a 64-bit integer into a bigint ahead of its checks. On the
 * string wire the text is a sign and digits; in a JSON body the value is a bigint, a
 * safe-integer number, or the string of digits that is the only lossless way to carry a
 * larger one.
 */
export function effectInt64Input(isWire: boolean) {
  if (isWire) return 'Schema.BigIntFromString'
  return `Schema.Union([Schema.BigInt,Schema.Number.check(Schema.isInt()),Schema.String.check(Schema.isPattern(${regexSource(INTEGER_TEXT_PATTERN)}))]).pipe(Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({decode:(input)=>globalThis.BigInt(input),encode:(output)=>output})))`
}

/** The bound and `multipleOf` checks of a numeric node. */
export function effectNumberChecks(
  schema: BigintSchema,
  lit: (n: number | bigint) => string = (n) => `${n}`,
  suffix = '',
) {
  const minimumMessage = schema['x-minimum-message']
  const minErrorPart = effectErrorPart(minimumMessage)
  const maximumMessage = schema['x-maximum-message']
  const maxErrorPart = effectErrorPart(maximumMessage)
  // v3.0: exclusive bounds get their own message (isGreaterThan / isLessThan)
  const exMinMessage = schema['x-exclusiveMinimum-message']
  const exMinErrorPart = effectErrorPart(exMinMessage)
  const exMaxMessage = schema['x-exclusiveMaximum-message']
  const exMaxErrorPart = effectErrorPart(exMaxMessage)
  const multipleOfMessage = schema['x-multipleOf-message']
  const multipleOfErrorPart = effectErrorPart(multipleOfMessage)
  const minimum = (() => {
    if (schema.minimum !== undefined) {
      return schema.exclusiveMinimum === true
        ? `Schema.isGreaterThan${suffix}(${lit(schema.minimum)}${exMinErrorPart})`
        : `Schema.isGreaterThanOrEqualTo${suffix}(${lit(schema.minimum)}${minErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMinimum` is a bound of its own, checked beside `minimum`.
  const exclusiveMinimum =
    typeof schema.exclusiveMinimum === 'number'
      ? `Schema.isGreaterThan${suffix}(${lit(schema.exclusiveMinimum)}${exMinErrorPart})`
      : undefined
  const maximum = (() => {
    if (schema.maximum !== undefined) {
      return schema.exclusiveMaximum === true
        ? `Schema.isLessThan${suffix}(${lit(schema.maximum)}${exMaxErrorPart})`
        : `Schema.isLessThanOrEqualTo${suffix}(${lit(schema.maximum)}${maxErrorPart})`
    }
    return undefined
  })()
  // A 2020-12 numeric `exclusiveMaximum` is a bound of its own, checked beside `maximum`.
  const exclusiveMaximum =
    typeof schema.exclusiveMaximum === 'number'
      ? `Schema.isLessThan${suffix}(${lit(schema.exclusiveMaximum)}${exMaxErrorPart})`
      : undefined
  // v4 has no `isMultipleOfBigInt`, so a bigint's `multipleOf` is a filter of its own.
  const multipleOf =
    schema.multipleOf === undefined
      ? undefined
      : suffix === 'BigInt'
        ? `Schema.makeFilter((input)=>input%${lit(schema.multipleOf)}===0n${multipleOfErrorPart})`
        : `Schema.isMultipleOf(${lit(schema.multipleOf)}${multipleOfErrorPart})`
  return [minimum, exclusiveMinimum, maximum, exclusiveMaximum, multipleOf].filter(
    (v) => v !== undefined,
  )
}

/**
 * Wire text checked against the integer or JSON number grammar, then decoded to a finite
 * number. `Schema.FiniteFromString` uses `Number`, which accepts `""`, `" "` and `"0x10"`.
 */
export function effectWireNumericInput(kind: 'integer' | 'number') {
  const pattern = regexSource(kind === 'integer' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN)
  return `Schema.String.check(Schema.isPattern(${pattern})).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)})))`
}

/**
 * Whether `schema` takes a value only by decoding it: a `not` beside a combinator may be checked
 * on the input (#723), which neither side of the schema tells of on its own. On the string wire
 * the value read is checked instead (#724).
 */
function isTakenByDecoding(schema: JSONSchema, options: GenerateOptions | undefined) {
  return (
    !isStringWireLocation(options?.paramIn) && hasNotBesideCombinator(schema, options?.definitions)
  )
}

/** The source of the side of `schema`, emitted as `code`, that a value is read from. */
export function effectEncoded(schema: JSONSchema, code: string, options?: GenerateOptions) {
  return isTakenByDecoding(schema, options) ? code : `Schema.toEncoded(${code})`
}

/** The source that asks whether the schema emitted as `code` decodes the value `input`. */
export function effectDecodes(code: string, input: string) {
  return `(Schema.decodeUnknownResult(${code})(${input})._tag==='Success')`
}

/** The source that asks whether `schema`, emitted as `code`, takes the value `input`. */
export function effectTakes(
  schema: JSONSchema,
  code: string,
  input: string,
  options?: GenerateOptions,
) {
  return isTakenByDecoding(schema, options)
    ? effectDecodes(code, input)
    : `Schema.is(${code})(${input})`
}

/**
 * Replace every decoding failure of `inner` with a single message.
 *
 * v4 annotates a node with a plain `message` string, but that only covers
 * issues the node itself reports — a missing or mistyped key is reported
 * deeper and keeps its own message. Validating the whole value through one
 * filter and then decoding restores the v3 `transformOrFail` behaviour of
 * collapsing any failure into the given message, and `decodeTo` carries the
 * inner schema's type through.
 */
export function wholeValueMessage(inner: string, message: string) {
  return `Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(${inner})(input),${effectError(message)})).pipe(Schema.decodeTo(${inner}))`
}
