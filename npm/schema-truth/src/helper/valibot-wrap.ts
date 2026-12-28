import { isDefaultOnlyMember, isNullable, isSchemaNode } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import {
  bigintDefaultLiteral,
  defaultBigintFormat,
  bigintDigitsLiteral,
  bigintValueLiteral,
  isUnwritableDigits,
  isWritableBigintDefault,
} from './bigint.js'
import { readCodeExtension } from './code-extensions.js'
import type { CodeExtensionOptions } from './code-extensions.js'
import { coerceDefault } from './default.js'
import { serializeJSValue } from './meta.js'
import { examplesOf, isOptionalByKeptDefault } from './schema.js'
import type { SchemaDefinitions } from './schema.js'
import { jsLiteral } from './value.js'
import { isNullMatchedFirst, wireDefaultValue, wireNullText } from './wire.js'

/** The options of {@link valibotWrap} beyond the code extensions. */
export type ValibotWrapOptions = CodeExtensionOptions & {
  /**
   * The expression is the `null` schema itself (a `type: 'null'` node): nullability adds
   * nothing to it, so it is not wrapped a second time.
   */
  readonly nullSchema?: boolean
  /**
   * The schema reads a string-wire parameter: its input is text, so a default is spelled
   * in its text form (`'1'`, `'true'`), which the pipe coerces back.
   */
  readonly stringWire?: boolean
  /**
   * On the string wire, the schema also takes its `default` as the value the text is read
   * into, so the default is written as that value, not as its text: an enum member a string
   * member spells, whose text would read as that string (#292).
   */
  readonly typedDefault?: boolean
  /**
   * A wire default already spelled for its readers, written as it is: an array or object
   * whose scalars are each the text or the value the reader at their place takes (#413, #431).
   */
  readonly spelledDefault?: unknown
  /**
   * The text `null` is read as `null` ahead of the schema, which takes `null` but no
   * string. A combinator's members would coerce the text to `0` or `false` first, so
   * such a schema is also made nullable unless a `null` literal of its own matches first.
   */
  readonly nullText?: boolean
  /**
   * The expression reads wire text through a `v.transform`, where a JSON Schema converter
   * of the input side (`@valibot/to-json-schema` with `typeMode: 'input'`) stops: the
   * spec's own schema is put ahead of it as `v.metadata(...)`, so the document is complete.
   */
  readonly wireDocument?: boolean
  /** Definitions a `default` beside a `$ref` is reconciled against. */
  readonly definitions?: SchemaDefinitions
}

/** OpenAPI keywords a JSON Schema document has no use for. */
const NON_JSON_SCHEMA_KEYS = new Set(['discriminator', 'xml', 'externalDocs', 'example'])

/** The keywords whose value is a schema or a list of schemas. */
const SCHEMA_VALUED_KEYS = new Set([
  'items',
  'additionalItems',
  'contentSchema',
  'prefixItems',
  'additionalProperties',
  'unevaluatedProperties',
  'unevaluatedItems',
  'propertyNames',
  'contains',
  'not',
  'if',
  'then',
  'else',
  'allOf',
  'anyOf',
  'oneOf',
])

/** The keywords whose value maps names to schemas. */
const SCHEMA_MAP_KEYS = new Set([
  'properties',
  'dependencies',
  'patternProperties',
  'dependentSchemas',
  '$defs',
  'definitions',
])

/**
 * The `v.string(...)` a pipe starts with, if it does. The document goes after it, so the
 * pipe still expects a string (a union's message names what its members expect); the
 * original pipe follows as a nested schema, where the converter stops before its regex.
 */
export function leadingStringSchema(expression: string) {
  const head = 'v.pipe(v.string('
  if (!expression.startsWith(head)) return undefined
  let depth = 1
  let quote: string | undefined = undefined
  let isEscaped = false
  for (let index = head.length; index < expression.length; index += 1) {
    const char = expression[index]
    if (quote !== undefined) {
      if (isEscaped) isEscaped = false
      else if (char === '\\') isEscaped = true
      else if (char === quote) quote = undefined
    } else if (char === '"' || char === "'" || char === '`') quote = char
    else if (char === '(') depth += 1
    else if (char === ')') {
      depth -= 1
      if (depth === 0) return expression.slice('v.pipe('.length, index + 1)
    }
  }
  return undefined
}

/** An object's entries; none for anything else. */
function entriesOf(value: unknown): [string, unknown][] {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? Object.entries(value)
    : []
}

/**
 * The spec's own schema of a wire node as a JSON Schema document: `x-` extensions and the
 * OpenAPI-only keywords left out, OpenAPI 3.0's `nullable` written as a `null` type and
 * `example` as `examples`. The root's `default`, beside it or in an `allOf` member of its own,
 * is left to `v.optional` unless `keepRootDefault` (the parameter readers come ahead of that
 * `v.optional`), and a property with a default is not `required`. `undefined` when a `$ref`
 * sits anywhere inside, since the document would point at a definition it does not hold.
 */
export function wireDocument(
  schema: JSONSchema,
  options?: { readonly keepRootDefault?: boolean },
): { readonly [key: string]: unknown } | undefined {
  const state = { hasRef: false }
  const visit = (value: unknown, isSchema: boolean, isRoot = false): unknown => {
    if (Array.isArray(value)) return value.map((item: unknown) => visit(item, isSchema))
    if (typeof value !== 'object' || value === null) return value
    const entries = entriesOf(value)
    if (!isSchema) {
      return Object.fromEntries(entries.map(([key, item]) => [key, visit(item, false)]))
    }
    const record = new Map(entries)
    if (record.has('$ref')) state.hasRef = true
    const out = new Map<string, unknown>()
    const isRootDefaultLeft = isRoot && options?.keepRootDefault !== true
    for (const [key, item] of entries) {
      if (key.startsWith('x-') || key === 'nullable' || NON_JSON_SCHEMA_KEYS.has(key)) continue
      // The root's `default` is documented by `v.optional`; below it the converter never
      // reaches the inner pipes, so the document carries it.
      if (key === 'default' && isRootDefaultLeft) continue
      // So is a default in a root `allOf` member of its own, which is the root's (#412).
      const members =
        key === 'allOf' && isRootDefaultLeft && Array.isArray(item)
          ? item.filter((member: unknown) => !(isSchemaNode(member) && isDefaultOnlyMember(member)))
          : undefined
      if (members?.length === 0) continue
      const documented = members ?? item
      out.set(
        key,
        SCHEMA_MAP_KEYS.has(key)
          ? Object.fromEntries(entriesOf(documented).map(([name, sub]) => [name, visit(sub, true)]))
          : visit(documented, SCHEMA_VALUED_KEYS.has(key)),
      )
    }
    if (!record.has('examples') && record.has('example')) {
      out.set('examples', [record.get('example')])
    }
    // A property whose default is kept, beside it or in an `allOf` member of its own (#412),
    // may be left out, as `v.optional` lets it; the object reads it the same way.
    const required: unknown = out.get('required')
    if (Array.isArray(required)) {
      const properties = new Map(entriesOf(record.get('properties')))
      const kept = required.filter((name: unknown) => {
        const property = typeof name === 'string' ? properties.get(name) : undefined
        return !(isSchemaNode(property) && isOptionalByKeptDefault(property))
      })
      if (kept.length > 0) out.set('required', kept)
      else out.delete('required')
    }
    const type: unknown = out.get('type')
    const enumValues: unknown = out.get('enum')
    if (record.get('nullable') === true) {
      if (type !== undefined) {
        const types: unknown[] = Array.isArray(type) ? type : [type]
        if (!types.includes('null')) out.set('type', [...types, 'null'])
      }
      if (Array.isArray(enumValues) && !enumValues.includes(null)) {
        const values: unknown[] = enumValues
        out.set('enum', [...values, null])
      }
      if (out.has('const') && out.get('const') !== null) {
        out.set('enum', [out.get('const'), null])
        out.delete('const')
      }
    }
    // A combinator's members still reject `null`, so the null type is added beside it.
    const isNullableCombinator =
      record.get('nullable') === true && ['oneOf', 'anyOf', 'allOf'].some((key) => out.has(key))
    // OpenAPI 3.0's boolean exclusive bounds, in the numeric form of draft-07 and 2020-12.
    for (const [exclusive, bound] of [
      ['exclusiveMinimum', 'minimum'],
      ['exclusiveMaximum', 'maximum'],
    ] as const) {
      const flag = out.get(exclusive)
      if (typeof flag !== 'boolean') continue
      out.delete(exclusive)
      const boundValue = out.get(bound)
      if (flag && typeof boundValue === 'number') {
        out.delete(bound)
        out.set(exclusive, boundValue)
      }
    }
    return isNullableCombinator
      ? { anyOf: [Object.fromEntries(out), { type: 'null' }] }
      : Object.fromEntries(out)
  }
  const document = entriesOf(visit(schema, true, true))
  return state.hasRef ? undefined : Object.fromEntries(document)
}

/** A default as the Valibot literal of the schema's input: a bigint for a 64-bit integer. */
function defaultLiteral(format: string | undefined, value: unknown, stringWire: boolean) {
  if (stringWire) return jsLiteral(wireDefaultValue(value))
  const digits = bigintDigitsLiteral(format, value)
  if (digits !== undefined) return digits
  if (typeof value === 'number') {
    if (format === 'int64' || format === 'uint64') return bigintValueLiteral(value)
    if (format === 'bigint') return `globalThis.BigInt(${value})`
  }
  return jsLiteral(value)
}

/**
 * Wraps a Valibot schema string with `v.nullable()`, `v.optional(..., default)`,
 * metadata actions (`v.description()` / `v.metadata()`) and `v.brand()` based on the
 * JSON Schema's `default` / `nullable` / `x-brand` and OpenAPI metadata fields. All
 * actions are consolidated into a single outer `v.pipe(...)`.
 *
 * `v.optional(schema, default)` is the outermost of the three so that an object never
 * has to wrap the property again: the key is optional and its default applies whatever
 * the schema inside.
 *
 * Metadata mapping (Valibot v1 actions):
 * - `description` → `v.description(text)`
 * - `examples` (or `[example]`), `deprecated`, `externalDocs`, `readOnly`,
 *   `writeOnly` → `v.metadata({ ... })`
 *
 * @see https://valibot.dev/api/metadata/
 * @see https://valibot.dev/api/description/
 */
export function valibotWrap(valibotStr: string, schema: JSONSchema, options?: ValibotWrapOptions) {
  const nullText = options?.nullText === true
  const nullable =
    (isNullable(schema) && options?.nullSchema !== true) ||
    (nullText && !isNullMatchedFirst(schema))
  const withNullable = nullable ? `v.nullable(${valibotStr})` : valibotStr
  const withNullTextRead = nullText
    ? `v.pipe(v.unknown(),v.transform(${wireNullText('input')}),${withNullable})`
    : withNullable
  const document = options?.wireDocument === true || nullText ? wireDocument(schema) : undefined
  const leadingString = leadingStringSchema(withNullTextRead)
  const withNullText =
    document === undefined
      ? withNullTextRead
      : leadingString !== undefined
        ? `v.pipe(${leadingString},v.metadata(${serializeJSValue(document)}),${withNullTextRead})`
        : withNullTextRead.startsWith('v.pipe(v.unknown(),')
          ? `v.pipe(v.unknown(),v.metadata(${serializeJSValue(document)}),${withNullTextRead.slice('v.pipe(v.unknown(),'.length)}`
          : `v.pipe(v.unknown(),v.metadata(${serializeJSValue(document)}),${withNullTextRead})`
  const defaultResult =
    schema.default !== undefined
      ? coerceDefault(schema, schema.default, options?.definitions)
      : undefined
  // On the string wire a default is spelled as its text, unless the schema takes the value.
  const isTextDefault = options?.stringWire === true && options.typedDefault !== true
  // A `default` beside a `$ref` is the bigint its target holds; a fraction there is dropped.
  // Digits an integer read kept are a bigint of that read's format (#312).
  const defaultFormat =
    defaultResult?.digits ??
    (typeof defaultResult?.value === 'number'
      ? defaultBigintFormat(schema, defaultResult.value, options?.definitions)
      : undefined)
  // A default holding 64-bit integers (an array's items, an object's fields) is written with
  // bigint literals; on
  // the string wire a default is the text, as it is.
  const bigintLiteralDefault =
    defaultResult?.keep === true && !isTextDefault
      ? bigintDefaultLiteral(schema, defaultResult.value, options?.definitions, jsLiteral)
      : undefined
  const hasDefault =
    defaultResult?.keep === true &&
    (options?.stringWire === true ||
      !isUnwritableDigits(defaultResult, schema, options?.definitions)) &&
    bigintLiteralDefault !== null &&
    isWritableBigintDefault(defaultResult.value, defaultFormat)
  const withDefault = hasDefault
    ? `v.optional(${withNullText},${options?.spelledDefault !== undefined ? jsLiteral(options.spelledDefault) : (bigintLiteralDefault ?? defaultLiteral(defaultFormat, defaultResult.value, isTextDefault))})`
    : withNullText

  const examples = examplesOf(schema)
  const actions: string[] = []
  if (schema.description !== undefined) {
    actions.push(`v.description(${JSON.stringify(schema.description)})`)
  }
  const metaObj: { [key: string]: unknown } = {}
  if (examples !== undefined) metaObj.examples = examples
  if (schema.deprecated !== undefined) metaObj.deprecated = schema.deprecated
  if (schema.externalDocs !== undefined) metaObj.externalDocs = schema.externalDocs
  if (schema.readOnly !== undefined) metaObj.readOnly = schema.readOnly
  if (schema.writeOnly !== undefined) metaObj.writeOnly = schema.writeOnly
  // A wire value is documented as the value it is read into (a number, a boolean, a list of
  // them...), so its default is documented as that value too, over the text `v.optional` holds.
  if (
    hasDefault &&
    isTextDefault &&
    typeof defaultResult.value !== 'string' &&
    defaultFormat === undefined
  ) {
    metaObj.default = defaultResult.value
  }
  if (Object.keys(metaObj).length > 0) {
    actions.push(`v.metadata(${serializeJSValue(metaObj)})`)
  }

  if (schema['x-readonly'] === true) {
    actions.push('v.readonly()')
  }

  const brand = schema['x-brand']
  if (typeof brand === 'string') {
    actions.push(`v.brand(${JSON.stringify(brand)})`)
  }

  const check = readCodeExtension(schema, 'x-check', options)
  if (check) actions.push(check)
  const transform = readCodeExtension(schema, 'x-transform', options)
  if (transform) actions.push(transform)
  const pipeExt = readCodeExtension(schema, 'x-pipe', options)
  if (pipeExt) actions.push(pipeExt)

  const piped = actions.length === 0 ? withDefault : `v.pipe(${withDefault},${actions.join(',')})`
  if (schema['x-fallback'] !== undefined) {
    return `v.fallback(${piped},${jsLiteral(schema['x-fallback'])})`
  }
  return piped
}
