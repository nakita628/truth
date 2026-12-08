import { isNullable } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { coerceDefault, jsonLiteral } from '../utils/index.js'
import {
  bigintDefaultLiteral,
  bigintDigitsLiteral,
  bigintFormatOf,
  bigintValueLiteral,
  isBigintSchema,
  isUnwritableDigits,
  isWritableBigintDefault,
  isBigintDigitsReader,
} from './bigint.js'
import { readCodeExtension } from './code-extensions.js'
import type { CodeExtensionOptions } from './code-extensions.js'
import { serializeJSValue } from './meta.js'
import { examplesOf } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/** The options of {@link zodWrap}. */
export type ZodWrapOptions = CodeExtensionOptions & {
  /**
   * The expression is the `null` schema itself (a `type: 'null'` node): nullability adds
   * nothing to it, so it is not wrapped a second time.
   */
  readonly nullSchema?: boolean
  /** Definitions a `default` beside a `$ref` is reconciled against. */
  readonly definitions?: SchemaDefinitions
}

/**
 * Wraps a Zod schema string with `.default()`, `.nullable()`, `.brand<...>()`
 * and a single Zod v4 metadata chain (`.meta({ ... })`) based on the JSON
 * Schema's `default` / `nullable` / `x-brand` and OpenAPI metadata fields.
 *
 * When `options.unsafeCodeExtensions` is true, chain-term extensions
 * (`x-refine` / `x-transform` / `x-pipe`) are appended between brand and
 * meta, and the outermost extensions (`x-codec` / `x-preprocess`) replace
 * the final result with their raw expression value.
 *
 * @see https://zod.dev/metadata
 */
export function zodWrap(zodStr: string, schema: JSONSchema, options?: ZodWrapOptions) {
  // A `default` beside a `$ref` is the bigint its target holds. Read only for a number.
  const bigintFormat = () => bigintFormatOf(schema, options?.definitions, isBigintSchema)
  const formatLiteral = (value: unknown) => {
    if (typeof value === 'boolean') return `${value}`
    // Digits past 2^53 on an integer node are its bigint (#312); a string node keeps text.
    const digits = isBigintDigitsReader(schema, options?.definitions)
      ? bigintDigitsLiteral(bigintFormat(), value)
      : undefined
    if (digits !== undefined) return digits
    if (typeof value === 'number') {
      const format = bigintFormat()
      if (format === 'int64' || format === 'uint64') return bigintValueLiteral(value)
      if (format === 'bigint') return `globalThis.BigInt(${value})`
      return `${value}`
    }
    if (schema.type === 'date' && typeof value === 'string') {
      return `new globalThis.Date(${JSON.stringify(value)})`
    }
    return jsonLiteral(value)
  }
  const defaultResult =
    schema.default !== undefined
      ? coerceDefault(schema, schema.default, options?.definitions)
      : undefined
  // `.nullable()` must precede `.default()` so a `default: null` is valid against
  // the nullable type; for non-null defaults the order is behaviourally identical.
  const withNullable =
    isNullable(schema) && options?.nullSchema !== true ? `${zodStr}.nullable()` : zodStr
  // A default holding 64-bit integers (an array's items, an object's fields) is written with
  // bigint literals.
  const bigintLiteralDefault =
    defaultResult?.keep === true
      ? bigintDefaultLiteral(schema, defaultResult.value, options?.definitions, formatLiteral)
      : undefined
  // Digits an integer read kept are written as a bigint of that read's format, or dropped
  // where an `allOf` member reads them as text or a number (#312).
  const digitsLiteral =
    defaultResult?.digits === undefined
      ? undefined
      : bigintDigitsLiteral(defaultResult.digits, defaultResult.value)
  const withDefault =
    defaultResult?.keep === true &&
    !isUnwritableDigits(defaultResult, schema, options?.definitions) &&
    bigintLiteralDefault !== null &&
    (typeof defaultResult.value !== 'number' ||
      isWritableBigintDefault(defaultResult.value, bigintFormat()))
      ? `${withNullable}.default(${bigintLiteralDefault ?? digitsLiteral ?? formatLiteral(defaultResult.value)})`
      : withNullable
  const withReadonly = schema['x-readonly'] === true ? `${withDefault}.readonly()` : withDefault
  // `x-prefault` and `x-catch` are values of the schema too, written as a default is.
  const valueLiteral = (value: unknown) =>
    bigintDefaultLiteral(schema, value, options?.definitions, formatLiteral) ?? formatLiteral(value)
  const withPrefault =
    schema['x-prefault'] !== undefined
      ? `${withReadonly}.prefault(${valueLiteral(schema['x-prefault'])})`
      : withReadonly
  const withCatch =
    schema['x-catch'] !== undefined
      ? `${withPrefault}.catch(${valueLiteral(schema['x-catch'])})`
      : withPrefault
  const brand = schema['x-brand']
  const withBrand = typeof brand === 'string' ? `${withCatch}.brand<"${brand}">()` : withCatch

  const refine = readCodeExtension(schema, 'x-refine', options)
  const transform = readCodeExtension(schema, 'x-transform', options)
  const pipe = readCodeExtension(schema, 'x-pipe', options)
  const withRefine = refine ? `${withBrand}${refine}` : withBrand
  const withTransform = transform ? `${withRefine}${transform}` : withRefine
  const withPipe = pipe ? `${withTransform}${pipe}` : withTransform

  const examples = examplesOf(schema)
  const metaObj: { [key: string]: unknown } = {}
  if (schema.description !== undefined) metaObj.description = schema.description
  if (examples !== undefined) metaObj.examples = examples
  if (schema.deprecated !== undefined) metaObj.deprecated = schema.deprecated
  if (schema.externalDocs !== undefined) metaObj.externalDocs = schema.externalDocs
  if (schema.readOnly !== undefined) metaObj.readOnly = schema.readOnly
  if (schema.writeOnly !== undefined) metaObj.writeOnly = schema.writeOnly
  const withMeta =
    Object.keys(metaObj).length === 0 ? withPipe : `${withPipe}.meta(${serializeJSValue(metaObj)})`

  const codec = readCodeExtension(schema, 'x-codec', options)
  const preprocess = readCodeExtension(schema, 'x-preprocess', options)
  if (codec) return codec
  if (preprocess) return preprocess
  return withMeta
}
