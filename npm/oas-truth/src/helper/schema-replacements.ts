import type { ComponentAdapter, ParamIn, SchemaSlot } from '../adapter/index.js'
import type { Components, Schema } from '../openapi/index.js'
import { isRecord, makeSchemaVarName } from '../utils/index.js'
import { contentSchema } from './content.js'
import { assertAcyclicSchema } from './cycle.js'
import { prepareInlineSchema, schemaIdentifiersOf } from './discriminator.js'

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
 * The schema of a header or parameter at `path` given by inline `content`, with the options
 * its text is read by: the media type (JSON parsed before the check) and, for a parameter,
 * its location. As `components.headers` and `components.parameters` read it.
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
  const content = contentSchema(v.content, options?.mediaTypes)
  // A media type given by a `$ref` is emitted as a reference to its declaration.
  if (content === undefined || !isRecord(v.content) || !isRecord(v.content[content.mediaType])) {
    return undefined
  }
  const media = v.content[content.mediaType]
  if (!isRecord(media) || media.schema !== content.schema) return undefined
  const paramIn = owner === 'parameters' && isParamIn(v.in) ? v.in : undefined
  return { ...content, paramIn }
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
  const contentEntries: readonly (readonly [unknown, string])[] =
    content === undefined
      ? []
      : (() => {
          const contentPath = [...path, 'content', content.mediaType, 'schema']
          assertAcyclicSchema(
            content.schema,
            [...(options?.label === undefined ? [] : [options.label]), ...contentPath].join('.'),
          )
          const raw = adapter.toExpression(
            prepareInlineSchema(content.schema, options?.schemas, options?.identifiers),
            content.paramIn,
            { contentType: content.mediaType },
          )
          return [
            [
              content.schema,
              adapter.wrapSchema
                ? adapter.wrapSchema(raw, slotAt(contentPath, options?.slot))
                : raw,
            ],
          ]
        })()
  seen.add(v)
  // The content's schema has its entry already: the walk below leaves it.
  if (content !== undefined) seen.add(content.schema)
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
  if (content !== undefined) seen.delete(content.schema)
  return [...contentEntries, ...entries]
}
