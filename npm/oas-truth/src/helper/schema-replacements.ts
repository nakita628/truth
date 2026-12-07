import type { ComponentAdapter, ParamIn, SchemaSlot } from '../adapter/index.js'
import { isParamStyle } from '../adapter/index.js'
import type { Components, Schema } from '../openapi/index.js'
import { isRecord, makeSchemaVarName } from '../utils/index.js'
import { contentSchema } from './content.js'
import { assertAcyclicSchema } from './cycle.js'
import { prepareInlineSchema, schemaIdentifiersOf } from './discriminator.js'
import { valueToCode } from './ref-resolver.js'

function isInlineSchema(value: unknown): value is Schema {
  if (!isRecord(value)) return false
  if ('$ref' in value) return false
  return (
    'type' in value ||
    'properties' in value ||
    'items' in value ||
    'oneOf' in value ||
    'anyOf' in value ||
    'allOf' in value ||
    'enum' in value ||
    'const' in value ||
    'not' in value
  )
}

export type SchemaReplacementsOptions = {
  readonly slot?: SchemaSlot
  readonly identifiers?: ReadonlyMap<string, string>
  /**
   * The document's `components.schemas`: an inline discriminator pins its unmapped members'
   * own values from them, as a component declaration does.
   */
  readonly schemas?: { readonly [k: string]: Schema }
  /** Where `value` sits (`components.responses.Ok`), which a circular schema's error names. */
  readonly label?: string
  /** The document's `components.mediaTypes`, which a header's or parameter's `content` may name. */
  readonly mediaTypes?: Components['mediaTypes']
}

/** The locations a Parameter Object's `in` names. */
const PARAM_INS: readonly string[] = ['query', 'path', 'header', 'cookie'] satisfies ParamIn[]

function isParamIn(value: unknown): value is ParamIn {
  return typeof value === 'string' && PARAM_INS.includes(value)
}

/**
 * The schema of a header or parameter at `path` given by `content`, with the options its
 * text is read by: the media type (JSON parsed before the check) and, for a parameter, its
 * location and `allowEmptyValue`. As `components.headers` and `components.parameters` read it.
 */
function contentSlot(
  v: unknown,
  path: readonly string[],
  adapter: ComponentAdapter,
  options: SchemaReplacementsOptions | undefined,
) {
  if (adapter.readsContentType !== true || !isRecord(v) || isRecord(v.schema)) return undefined
  const owner = path.at(-2)
  if (owner !== 'headers' && owner !== 'parameters') return undefined
  // A Parameter Object names its location; an example's value or a Link Object's
  // `parameters` is data, not a Header or Parameter Object.
  if (owner === 'parameters' && !isParamIn(v.in)) return undefined
  if (isDataPath(path)) return undefined
  const content = contentSchema(v.content, options?.mediaTypes)
  if (content === undefined || !isRecord(content.entry)) return undefined
  const isParameter = owner === 'parameters'
  return {
    ...content,
    entry: content.entry,
    paramIn: isParameter && isParamIn(v.in) ? v.in : undefined,
    allowEmptyValue: isParameter && v.allowEmptyValue === true,
  }
}

/** Whether `path` reaches data (an example's value, a Link Object) rather than a slot. */
function isDataPath(path: readonly string[]) {
  return path.some((key) => key === 'examples' || key === 'example' || key === 'links')
}

/**
 * The Parameter Object `v` at `path` given by `schema`, with the options its text is read
 * by: its location, `style`, `explode` and `allowEmptyValue`, as `components.parameters`
 * reads it (#301).
 */
function parameterSlot(
  v: unknown,
  path: readonly string[],
  identifiers: ReadonlyMap<string, string> | undefined,
) {
  if (!isRecord(v) || path.at(-2) !== 'parameters' || !isParamIn(v.in) || isDataPath(path)) {
    return undefined
  }
  const { schema } = v
  // Any schema, as `components.parameters` reads it; a `$ref` only when it names a
  // component schema, which the module declares.
  if (!isRecord(schema)) return undefined
  if (
    '$ref' in schema &&
    (typeof schema.$ref !== 'string' || !makeSchemaVarName(schema.$ref, identifiers))
  ) {
    return undefined
  }
  return {
    schema,
    paramIn: v.in,
    options: {
      ...(typeof v.style === 'string' && isParamStyle(v.style) && { style: v.style }),
      ...(typeof v.explode === 'boolean' && { explode: v.explode }),
      ...(typeof v.allowEmptyValue === 'boolean' && { allowEmptyValue: v.allowEmptyValue }),
    },
  }
}

/**
 * Whether `path` is the schema of a header's or parameter's `content` that the adapter cannot
 * read: it stays data, as `components.headers` and `components.parameters` leave such a slot
 * undeclared, rather than a schema checking the raw text (#301).
 */
function isUnreadContentSchema(path: readonly string[], adapter: ComponentAdapter) {
  if (adapter.readsContentType === true || path.at(-1) !== 'schema' || path.at(-3) !== 'content') {
    return false
  }
  const owner = path.at(-5)
  return (owner === 'headers' || owner === 'parameters') && !isDataPath(path)
}

function slotAt(path: readonly string[], fallback?: SchemaSlot) {
  if (path.includes('headers')) return 'header'
  if (path.includes('parameters')) return 'parameter'
  if (path.includes('content')) return fallback ?? 'response-content'
  return fallback ?? 'media-type'
}

export function makeSchemaReplacements(
  value: unknown,
  adapter: ComponentAdapter,
  options?: SchemaReplacementsOptions,
) {
  // A `$ref` slot and a nested `$ref` read one collision map: the caller's, or the one
  // `components.schemas` declarations are named by.
  const identifiers =
    options?.identifiers ??
    (options?.schemas === undefined ? undefined : schemaIdentifiersOf(options.schemas))
  return new Map(
    makeEntries(value, adapter, new Set(), [], {
      ...options,
      ...(identifiers !== undefined && { identifiers }),
    }),
  )
}

function makeEntries(
  v: unknown,
  adapter: ComponentAdapter,
  seen: Set<object>,
  path: readonly string[],
  options: SchemaReplacementsOptions | undefined,
): readonly (readonly [unknown, string])[] {
  if (v === null || v === undefined || typeof v !== 'object') return []
  // Cycle guard: a circular structure (e.g. from a bundled circular $ref) would
  // otherwise recurse forever.
  if (seen.has(v)) return []
  const wrap = (expr: string) =>
    adapter.wrapSchema ? adapter.wrapSchema(expr, slotAt(path, options?.slot)) : expr
  if (isUnreadContentSchema(path, adapter)) return []
  if (path.at(-1) === 'schema') {
    if (isInlineSchema(v)) {
      // A circular schema never reaches a generator.
      assertAcyclicSchema(
        v,
        [...(options?.label === undefined ? [] : [options.label]), ...path].join('.'),
      )
      return [
        [
          v,
          wrap(
            adapter.toExpression(prepareInlineSchema(v, options?.schemas, options?.identifiers)),
          ),
        ],
      ]
    }
    if (isRecord(v) && typeof v.$ref === 'string') {
      const varName = makeSchemaVarName(v.$ref, options?.identifiers)
      if (varName) return [[v, wrap(varName)]]
    }
  }
  const content = contentSlot(v, path, adapter, options)
  if (content !== undefined && isRecord(v)) {
    return [[v, contentSlotCode(v, content, adapter, seen, path, options)]]
  }
  const parameter = parameterSlot(v, path, options?.identifiers)
  if (parameter !== undefined && isRecord(v)) {
    const schemaPath = [...path, 'schema']
    if (!('$ref' in parameter.schema)) {
      assertAcyclicSchema(
        parameter.schema,
        [...(options?.label === undefined ? [] : [options.label]), ...schemaPath].join('.'),
      )
    }
    const raw = adapter.toExpression(
      prepareInlineSchema(parameter.schema, options?.schemas, options?.identifiers),
      parameter.paramIn,
      parameter.options,
    )
    const expr = adapter.wrapSchema
      ? adapter.wrapSchema(raw, slotAt(schemaPath, options?.slot))
      : raw
    // The expression depends on the parameter, not on the schema alone, which another slot
    // may share, so the replacement is the parameter's own object (as `contentSlotCode`).
    const { schema: _schema, ...rest } = v
    seen.add(v)
    const nested = makeEntries(rest, adapter, seen, path, options)
    seen.delete(v)
    const schemaSlot = {}
    return [
      [
        v,
        valueToCode(
          { ...rest, schema: schemaSlot },
          new Map([...nested, [schemaSlot, expr]]),
          options?.identifiers,
        ),
      ],
    ]
  }
  seen.add(v)
  const entries = Array.isArray(v)
    ? v.flatMap((item, index) =>
        makeEntries(item, adapter, seen, [...path, String(index)], options),
      )
    : isRecord(v)
      ? Object.entries(v).flatMap(([k, child]) =>
          makeEntries(child, adapter, seen, [...path, k], options),
        )
      : []
  seen.delete(v)
  return entries
}

/**
 * The header or parameter `v` given by `content`, as code: its media entry (a `$ref` replaced
 * by the media type it names, the reference's own keys over it) with the schema read as the
 * slot reads its text. The expression depends on the slot, not on the schema or media entry
 * alone, which another slot may share, so the replacement is the slot's own object. Every
 * other schema under it (an `encoding` header) is replaced as anywhere else.
 */
function contentSlotCode(
  v: { readonly [k: string]: unknown },
  content: NonNullable<ReturnType<typeof contentSlot>>,
  adapter: ComponentAdapter,
  seen: Set<object>,
  path: readonly string[],
  options: SchemaReplacementsOptions | undefined,
) {
  const mediaPath = [...path, 'content', content.mediaType]
  const contentPath = [...mediaPath, 'schema']
  assertAcyclicSchema(
    content.schema,
    [...(options?.label === undefined ? [] : [options.label]), ...contentPath].join('.'),
  )
  const raw = adapter.toExpression(
    prepareInlineSchema(content.schema, options?.schemas, options?.identifiers),
    content.paramIn,
    {
      contentType: content.mediaType,
      ...(content.allowEmptyValue && { allowEmptyValue: true }),
    },
  )
  const expr = adapter.wrapSchema
    ? adapter.wrapSchema(raw, slotAt(contentPath, options?.slot))
    : raw
  const { $ref: _ref, ...referenceKeys } = content.entry
  const { schema: _schema, ...media } = {
    ...content.media,
    ...(content.entry === content.media ? {} : referenceKeys),
  }
  const { content: _content, ...rest } = v
  seen.add(v)
  const nested = [
    ...makeEntries(rest, adapter, seen, path, options),
    ...makeEntries(media, adapter, seen, mediaPath, options),
  ]
  seen.delete(v)
  const schemaSlot = {}
  return valueToCode(
    { ...rest, content: { [content.mediaType]: { ...media, schema: schemaSlot } } },
    new Map([...nested, [schemaSlot, expr]]),
    options?.identifiers,
  )
}
