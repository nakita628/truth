import type { ComponentAdapter, ParamIn, SchemaSlot } from '../adapter/index.js'
import { isParamStyle } from '../adapter/index.js'
import type { Components, Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import { contentSchema } from './content.js'
import { assertAcyclicSchema } from './cycle.js'
import {
  prepareInlineSchema,
  definitionsOption,
  inlineWireReferences,
  schemaIdentifiersOf,
} from './discriminator.js'
import { makeSchemaVarName } from './naming.js'
import { valueToCode, valueToLiteral } from './ref-resolver.js'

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
  /**
   * Whether `value` is a map of names rather than an object of keywords: a Callback Object,
   * whose keys are its expressions.
   */
  readonly isNamed?: boolean
}

/** The keywords whose value is a map of names or a list, so the key under them is no keyword. */
const NAMING_KEYWORDS: ReadonlySet<string> = new Set([
  'headers',
  'parameters',
  'content',
  'examples',
  'links',
  'responses',
  'encoding',
  'properties',
  'patternProperties',
  'dependentSchemas',
  '$defs',
  'definitions',
])

/**
 * The keys of `path` that are keywords, in order: a key under a map (`headers`, `content`,
 * `callbacks`, ...) is a name the document chose, and a header or callback may be named
 * `example` or `links` (#301). A Callback Object's own keys are its expressions.
 */
function keywordsOf(path: readonly string[], isNamed: boolean) {
  const start: { readonly keywords: readonly string[]; readonly names: number } = {
    keywords: [],
    names: isNamed ? 1 : 0,
  }
  return path.reduce((state, key) => {
    if (state.names > 0) return { keywords: state.keywords, names: state.names - 1 }
    return {
      keywords: [...state.keywords, key],
      // A callback's name, then its expression.
      names: key === 'callbacks' ? 2 : NAMING_KEYWORDS.has(key) ? 1 : 0,
    }
  }, start).keywords
}

/** Whether `path` reaches data (an example's value, a Link Object) rather than a slot. */
function isDataPath(path: readonly string[], options: SchemaReplacementsOptions | undefined) {
  return keywordsOf(path, options?.isNamed === true).some(
    (key) => key === 'examples' || key === 'example' || key === 'links',
  )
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
  // A Parameter Object names its location.
  if (owner === 'parameters' && !isParamIn(v.in)) return undefined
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

/** Whether `schema` holds a `$ref` that names no component schema, which no module declares. */
function hasForeignReference(
  schema: unknown,
  identifiers: ReadonlyMap<string, string> | undefined,
  seen = new Set<object>(),
): boolean {
  if (schema === null || typeof schema !== 'object' || seen.has(schema)) return false
  const reference = isRecord(schema) && typeof schema.$ref === 'string' ? schema.$ref : undefined
  if (reference !== undefined && !makeSchemaVarName(reference, identifiers)) return true
  seen.add(schema)
  return Object.values(schema).some((child) => hasForeignReference(child, identifiers, seen))
}

/**
 * The Parameter Object `v` at `path` given by `schema`, with the options its text is read
 * by: its location, `style`, `explode` and `allowEmptyValue`, as `components.parameters`
 * reads it (#301). Any schema counts, a typeless one included, unless it refers to
 * something other than a component schema, which stays as it was.
 */
function parameterSlot(
  v: unknown,
  path: readonly string[],
  identifiers: ReadonlyMap<string, string> | undefined,
) {
  if (!isRecord(v) || path.at(-2) !== 'parameters' || !isParamIn(v.in)) return undefined
  if (!isRecord(v.schema)) return undefined
  if (hasForeignReference(v.schema, identifiers)) return undefined
  return {
    schema: v.schema,
    paramIn: v.in,
    options: {
      ...(typeof v.style === 'string' && isParamStyle(v.style) && { style: v.style }),
      ...(typeof v.explode === 'boolean' && { explode: v.explode }),
      ...(typeof v.allowEmptyValue === 'boolean' && { allowEmptyValue: v.allowEmptyValue }),
    },
  }
}

/**
 * Whether `path` is the schema of a header's or parameter's `content` that the adapter does
 * not read: it stays data, as `components.headers` and `components.parameters` leave such a
 * slot undeclared, rather than a schema that checks the raw text (#301).
 */
function isUnreadContentSchema(path: readonly string[], adapter: ComponentAdapter) {
  if (adapter.readsContentType === true || path.at(-1) !== 'schema' || path.at(-3) !== 'content') {
    return false
  }
  const owner = path.at(-5)
  return owner === 'headers' || owner === 'parameters'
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
  // An example's value or a Link Object is data, whatever its keys are named.
  if (isDataPath(path, options)) return []
  const wrap = (expr: string) =>
    adapter.wrapSchema ? adapter.wrapSchema(expr, slotAt(path, options?.slot)) : expr
  if (isUnreadContentSchema(path, adapter)) return [[v, valueToLiteral(v)]]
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
            adapter.toExpression(
              prepareInlineSchema(v, options?.schemas, options?.identifiers),
              undefined,
              definitionsOption(options?.schemas, options?.identifiers),
            ),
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
    return [[v, parameterSlotCode(v, parameter, adapter, seen, path, options)]]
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
 * The parameter `v` given by `schema`, as code: the schema read as the parameter's text is
 * (a component it refers to as text too, as `components.parameters` reads it). The
 * expression depends on the parameter, not on the schema alone, which a body may share, so
 * the replacement is the parameter's own object. Every other schema under it (an example
 * aside) is replaced as anywhere else.
 */
function parameterSlotCode(
  v: { readonly [k: string]: unknown },
  parameter: NonNullable<ReturnType<typeof parameterSlot>>,
  adapter: ComponentAdapter,
  seen: Set<object>,
  path: readonly string[],
  options: SchemaReplacementsOptions | undefined,
) {
  const schemaPath = [...path, 'schema']
  const schema = inlineWireReferences(parameter.schema, options?.schemas)
  assertAcyclicSchema(
    schema,
    [...(options?.label === undefined ? [] : [options.label]), ...schemaPath].join('.'),
  )
  const raw = adapter.toExpression(
    prepareInlineSchema(schema, options?.schemas, options?.identifiers),
    parameter.paramIn,
    { ...parameter.options, ...definitionsOption(options?.schemas, options?.identifiers) },
  )
  const expr = adapter.wrapSchema ? adapter.wrapSchema(raw, slotAt(schemaPath, options?.slot)) : raw
  const { schema: _schema, ...rest } = v
  seen.add(v)
  const nested = makeEntries(rest, adapter, seen, path, options)
  seen.delete(v)
  const schemaSlot = {}
  return valueToCode(
    { ...rest, schema: schemaSlot },
    new Map([...nested, [schemaSlot, expr]]),
    options?.identifiers,
  )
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
      ...definitionsOption(options?.schemas, options?.identifiers),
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
