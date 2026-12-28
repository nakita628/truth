import type { ComponentAdapter, SchemaSlot } from '../adapter/index.js'
import { isParamStyle } from '../adapter/index.js'
import type { Components, Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import { contentSchema } from './content.js'
import { directionSchema, directionSchemas } from './direction.js'
import type { Direction } from './direction.js'
import {
  prepareInlineSchema,
  definitionsOption,
  inlineWireReferences,
  isPointerIntoComponent,
  isSchema,
  schemaIdentifiersOf,
  withoutDefinitions,
} from './discriminator.js'
import { makeSchemaVarName } from './naming.js'
import { isParameterLocation } from './parameter.js'
import { valueToCode, valueToLiteral } from './ref-resolver.js'

function isInlineSchema(schema: Schema) {
  // A pointer into a component names a part of it, which no module declares: the part is
  // written where it is referenced (#681).
  if ('$ref' in schema) {
    return typeof schema.$ref === 'string' && isPointerIntoComponent(schema.$ref)
  }
  return (
    'type' in schema ||
    'properties' in schema ||
    'items' in schema ||
    'oneOf' in schema ||
    'anyOf' in schema ||
    'allOf' in schema ||
    'enum' in schema ||
    'const' in schema ||
    'not' in schema
  )
}

export type SchemaReplacementsOptions = {
  /**
   * What `value` holds: it names the slot a host's `wrapSchema` is given, and the direction its
   * schemas are read for (`request-content` as a request, `response-content` as a response).
   */
  readonly slot?: SchemaSlot
  readonly identifiers?: ReadonlyMap<string, string>
  /**
   * The document's `components.schemas`: an inline discriminator pins its unmapped members'
   * own values from them, as a component declaration does.
   */
  readonly schemas?: { readonly [k: string]: Schema }
  /**
   * Where `value` sits (`components.responses.Ok`). Nothing reads it: it named the place in
   * the error a schema that refers back to itself as an object was refused with, and such a
   * schema is generated now.
   *
   * @deprecated
   */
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
  if (owner === 'parameters' && !isParameterLocation(v.in)) return undefined
  const content = contentSchema(v.content, options?.mediaTypes)
  if (content === undefined || !isRecord(content.entry)) return undefined
  const isParameter = owner === 'parameters'
  return {
    ...content,
    entry: content.entry,
    paramIn: isParameter && isParameterLocation(v.in) ? v.in : undefined,
    allowEmptyValue: isParameter && v.allowEmptyValue === true,
  }
}

/**
 * Whether `schema` holds a `$ref` that names neither a component schema nor a part of one,
 * which no module declares.
 */
function hasForeignReference(
  schema: unknown,
  identifiers: ReadonlyMap<string, string> | undefined,
  seen = new Set<object>(),
): boolean {
  if (schema === null || typeof schema !== 'object' || seen.has(schema)) return false
  const reference = isRecord(schema) && typeof schema.$ref === 'string' ? schema.$ref : undefined
  const isForeign =
    reference !== undefined &&
    !makeSchemaVarName(reference, identifiers) &&
    !isPointerIntoComponent(reference)
  if (isForeign) return true
  seen.add(schema)
  return Object.values(schema).some((child) => hasForeignReference(child, identifiers, seen))
}

/**
 * The Parameter Object `v` at `path` given by `schema`, with the options its text is read
 * by: its location, `style`, `explode` and `allowEmptyValue`, as `components.parameters`
 * reads it (#301). Any schema counts, a typeless one and a boolean included, unless it refers
 * to something other than a component schema, which stays as it was.
 */
function parameterSlot(
  v: unknown,
  path: readonly string[],
  identifiers: ReadonlyMap<string, string> | undefined,
) {
  if (!isRecord(v) || path.at(-2) !== 'parameters' || !isParameterLocation(v.in)) return undefined
  if (typeof v.schema !== 'boolean' && !isSchema(v.schema)) return undefined
  // The definitions a schema carries are left out, and what they refer to with them.
  const read = typeof v.schema === 'boolean' ? v.schema : withoutDefinitions(v.schema)
  if (hasForeignReference(read, identifiers)) return undefined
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

/** The direction of what an operation holds under each keyword, and of what each slot holds. */
const DIRECTIONS: ReadonlyMap<string, Direction> = new Map<string, Direction>([
  ['requestBody', 'request'],
  ['parameters', 'request'],
  ['responses', 'response'],
  ['request-content', 'request'],
  ['parameter', 'request'],
  ['response-content', 'response'],
])

/**
 * `schema` as the direction of the slot at `path` reads it. The nearest keyword of an operation
 * over the slot decides (a callback of an operation has requests of its own), and without one
 * the slot the caller named. A slot of neither direction reads the schema as it is.
 */
function slotSchema(
  schema: Schema,
  path: readonly string[],
  options: SchemaReplacementsOptions | undefined,
) {
  const direction = [options?.slot ?? '', ...keywordsOf(path, options?.isNamed === true)]
    .map((key) => DIRECTIONS.get(key))
    .findLast((found) => found !== undefined)
  return direction === undefined ? schema : directionSchema(schema, direction, options?.schemas)
}

function slotAt(path: readonly string[], fallback?: SchemaSlot) {
  if (path.includes('headers')) return 'header'
  if (path.includes('parameters')) return 'parameter'
  if (path.includes('content')) return fallback ?? 'response-content'
  return fallback ?? 'media-type'
}

/** `expr` through the host's hook for the slot at `path`, or as it is without one. */
function wrapSlot(
  expr: string,
  adapter: ComponentAdapter,
  path: readonly string[],
  options: SchemaReplacementsOptions | undefined,
) {
  return adapter.wrapSchema ? adapter.wrapSchema(expr, slotAt(path, options?.slot)) : expr
}

export function makeSchemaReplacements(
  value: unknown,
  adapter: ComponentAdapter,
  options?: SchemaReplacementsOptions,
) {
  // A slot may name the form a component has for its direction.
  const schemas = options?.schemas === undefined ? undefined : directionSchemas(options.schemas)
  // A `$ref` slot and a nested `$ref` read one collision map: the caller's, or the one
  // `components.schemas` declarations are named by.
  const identifiers =
    options?.identifiers ?? (schemas === undefined ? undefined : schemaIdentifiersOf(schemas))
  return new Map(
    makeEntries(value, adapter, new Set(), [], {
      ...options,
      ...(schemas !== undefined && { schemas }),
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
  // An example's value or a Link Object is data, whatever its keys are named: a path that
  // reaches one holds no slot.
  const keywords = keywordsOf(path, options?.isNamed === true)
  const isData = keywords.some((key) => key === 'examples' || key === 'example' || key === 'links')
  if (isData) return []
  if (isUnreadContentSchema(path, adapter)) return [[v, valueToLiteral(v)]]
  if (path.at(-1) === 'schema' && isSchema(v)) {
    const schema = slotSchema(v, path, options)
    if (isInlineSchema(schema)) {
      const raw = adapter.toExpression(
        prepareInlineSchema(schema, options?.schemas, options?.identifiers),
        undefined,
        definitionsOption(options?.schemas, options?.identifiers),
      )
      return [[v, wrapSlot(raw, adapter, path, options)]]
    }
    if (typeof schema.$ref === 'string') {
      const varName = makeSchemaVarName(schema.$ref, options?.identifiers)
      if (varName) return [[v, wrapSlot(varName, adapter, path, options)]]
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
  // An object that a request and a response share (one YAML anchor) is read apart in each, so
  // each of the two is replaced as a whole, by the code its own slots give.
  const own = keywords.at(-1)
  const isDirected = own === path.at(-1) && (own === 'requestBody' || own === 'responses')
  return isDirected
    ? [...entries, [v, valueToCode(v, new Map(entries), options?.identifiers)]]
    : entries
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
  const { schema } = parameter
  const raw = adapter.toExpression(
    // A boolean schema holds nothing to prepare.
    typeof schema === 'boolean'
      ? schema
      : prepareInlineSchema(
          inlineWireReferences(slotSchema(schema, path, options), options?.schemas),
          options?.schemas,
          options?.identifiers,
        ),
    parameter.paramIn,
    { ...parameter.options, ...definitionsOption(options?.schemas, options?.identifiers) },
  )
  const expr = wrapSlot(raw, adapter, schemaPath, options)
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
  const raw = adapter.toExpression(
    prepareInlineSchema(
      slotSchema(content.schema, path, options),
      options?.schemas,
      options?.identifiers,
    ),
    content.paramIn,
    {
      contentType: content.mediaType,
      ...(content.allowEmptyValue && { allowEmptyValue: true }),
      ...definitionsOption(options?.schemas, options?.identifiers),
    },
  )
  const expr = wrapSlot(raw, adapter, contentPath, options)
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
