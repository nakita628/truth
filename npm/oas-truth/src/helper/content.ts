import type { Components, Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'

/** The prefix of a reference to a Media Type Object under `components.mediaTypes`. */
const MEDIA_TYPE_REF_PREFIX = '#/components/mediaTypes/'

/** `value` percent-decoded, or as it is when it holds a malformed sequence (`%ZZ`). */
function percentDecoded(value: string) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * The Media Type Object `entry` stands for: itself, or what its `$ref` names under
 * `components.mediaTypes`, followed through further references. A reference to anything
 * else, or one that leads back to itself, stands for none.
 */
function resolveMedia(
  entry: unknown,
  mediaTypes: Components['mediaTypes'],
  seen: ReadonlySet<string> = new Set(),
): { readonly [k: string]: unknown } | undefined {
  if (!isRecord(entry)) return undefined
  const ref = entry.$ref
  if (typeof ref !== 'string') return entry
  if (!ref.startsWith(MEDIA_TYPE_REF_PREFIX) || seen.has(ref)) return undefined
  // A URI fragment is percent-decoded first, then RFC 6901 reads `~1` as `/` and `~0` as `~`.
  const name = percentDecoded(ref.slice(MEDIA_TYPE_REF_PREFIX.length))
    .replaceAll('~1', '/')
    .replaceAll('~0', '~')
  return resolveMedia(mediaTypes?.[name], mediaTypes, new Set([...seen, ref]))
}

/**
 * The schema of a header or parameter given by `content` (a map of one media type) instead
 * of `schema`, with that media type. A media type given by a `$ref` is read from
 * `components.mediaTypes`.
 *
 * A media type that gives OpenAPI 3.2's `itemSchema` and no `schema` has none (#299).
 * `itemSchema` describes each item of a sequential media type (`application/jsonl`,
 * `text/event-stream`), and the specification does not say how the one text a header or
 * parameter holds splits into items, so nothing is checked rather than a split guessed.
 */
export function contentSchema(content: unknown, mediaTypes?: Components['mediaTypes']) {
  const [mediaType, entry] = isRecord(content) ? (Object.entries(content)[0] ?? []) : []
  const media = resolveMedia(entry, mediaTypes)
  if (mediaType === undefined || media === undefined || !isRecord(media.schema)) return undefined
  const schema: Schema = media.schema
  // `entry` is the object the document holds (a `$ref` maybe), `media` the one it stands for.
  return { mediaType, schema, entry, media }
}
