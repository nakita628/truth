import { isNullable } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import {
  bigintDefaultLiteral,
  bigintDigitsLiteral,
  bigintFormatOf,
  defaultBigintFormat,
  bigintValueLiteral,
  isBigintSchema,
  isUnwritableDigits,
  isWritableBigintDefault,
  isBigintDigitsReader,
} from './bigint.js'
import { readCodeExtension } from './code-extensions.js'
import type { CodeExtensionOptions } from './code-extensions.js'
import { coerceDefault } from './default.js'
import { serializeJSValue } from './meta.js'
import { examplesOf } from './schema.js'
import type { SchemaDefinitions } from './schema.js'
import { jsonLiteral } from './value.js'

/** The options of {@link zodWrap}. */
export type ZodWrapOptions = CodeExtensionOptions & {
  /**
   * The expression is the `null` schema itself (a `type: 'null'` node): nullability adds
   * nothing to it, so it is not wrapped a second time.
   */
  readonly nullSchema?: boolean
  /** Definitions a `default` beside a `$ref` is reconciled against. */
  readonly definitions?: SchemaDefinitions
  /** The expression is wrapped already, and takes the `x-catch` of the schema alone. */
  readonly isCatchOnly?: boolean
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
  const formatLiteral = (value: unknown) => {
    if (typeof value === 'boolean') return `${value}`
    // Digits past 2^53 on an integer node are its bigint (#312); a string node keeps text.
    // A `default` beside a `$ref` is the bigint its target holds.
    const digits = isBigintDigitsReader(schema, options?.definitions)
      ? bigintDigitsLiteral(bigintFormatOf(schema, options?.definitions, isBigintSchema), value)
      : undefined
    if (digits !== undefined) return digits
    if (typeof value === 'number') {
      // In a union, the bigint of the member the value is for (#424).
      const format = defaultBigintFormat(schema, value, options?.definitions)
      if (format === 'int64' || format === 'uint64') return bigintValueLiteral(value)
      if (format === 'bigint') return `globalThis.BigInt(${value})`
      return `${value}`
    }
    if (schema.type === 'date' && typeof value === 'string') {
      return `new globalThis.Date(${JSON.stringify(value)})`
    }
    return jsonLiteral(value)
  }
  /**
   * A value of the schema (`default`, `x-prefault`, `x-catch`) as its literal, read through
   * `coerceDefault`: `undefined` when there is none, or when the node does not take it.
   */
  const valueLiteral = (written: unknown) => {
    if (written === undefined) return undefined
    const result = coerceDefault(schema, written, options?.definitions)
    if (!result.keep || isUnwritableDigits(result, schema, options?.definitions)) return undefined
    // A value holding 64-bit integers (an array's items, an object's fields) is written
    // with bigint literals; `null` when one of them is a fraction.
    const container = bigintDefaultLiteral(
      schema,
      result.value,
      options?.definitions,
      formatLiteral,
    )
    if (container === null) return undefined
    if (
      typeof result.value === 'number' &&
      !isWritableBigintDefault(
        result.value,
        defaultBigintFormat(schema, result.value, options?.definitions),
      )
    ) {
      return undefined
    }
    // Digits an integer read kept are written as a bigint of that read's format (#312).
    const digits =
      result.digits === undefined ? undefined : bigintDigitsLiteral(result.digits, result.value)
    return container ?? digits ?? formatLiteral(result.value)
  }
  // `.nullable()` must precede `.default()` so a `default: null` is valid against
  // the nullable type; for non-null defaults the order is behaviourally identical.
  const withNullable =
    isNullable(schema) && options?.nullSchema !== true ? `${zodStr}.nullable()` : zodStr
  const defaultLiteral = valueLiteral(schema.default)
  const withDefault =
    defaultLiteral === undefined ? withNullable : `${withNullable}.default(${defaultLiteral})`
  const withReadonly = schema['x-readonly'] === true ? `${withDefault}.readonly()` : withDefault
  // `x-prefault` and `x-catch` are values of the schema too, read and written as a default
  // is: one the node does not take is left out (#404).
  const prefaultLiteral = valueLiteral(schema['x-prefault'])
  const withPrefault =
    prefaultLiteral === undefined ? withReadonly : `${withReadonly}.prefault(${prefaultLiteral})`
  const catchLiteral = valueLiteral(schema['x-catch'])
  const caught = catchLiteral === undefined ? '' : `.catch(${catchLiteral})`
  if (options?.isCatchOnly === true) return `${zodStr}${caught}`
  const withCatch = `${withPrefault}${caught}`
  const brand = schema['x-brand']
  const withBrand =
    typeof brand === 'string' ? `${withCatch}.brand<${JSON.stringify(brand)}>()` : withCatch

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
