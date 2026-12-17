import type { OpenAPI, Reference, RequestBody } from '../openapi/index.js'
import { isRecord, safeDecode } from '../utils/index.js'

/** What {@link resolveRequestBody} gives: the Request Body Object, or why there is none. */
type ResolvedRequestBody =
  | { readonly ok: true; readonly value: RequestBody }
  | { readonly ok: false; readonly error: string }

/**
 * What the local reference `ref` names in `document`, or `undefined` when it names nothing.
 * The URI fragment is percent-decoded, then read as an RFC 6901 JSON pointer, where `~1` is
 * `/` and `~0` is `~`.
 */
function pointerTarget(document: unknown, ref: string) {
  if (!ref.startsWith('#/')) return undefined
  return safeDecode(ref.slice(2))
    .split('/')
    .map((token) => token.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce<unknown>((node, token) => {
      if (Array.isArray(node)) {
        const items: readonly unknown[] = node
        return /^(?:0|[1-9]\d*)$/u.test(token) ? items[Number(token)] : undefined
      }
      return isRecord(node) && Object.hasOwn(node, token) ? node[token] : undefined
    }, document)
}

/** Whether `value` has the shape of a Request Body Object: what it holds has its type. */
function isRequestBody(value: unknown): value is RequestBody {
  return (
    isRecord(value) &&
    (value.description === undefined || typeof value.description === 'string') &&
    (value.required === undefined || typeof value.required === 'boolean') &&
    (value.content === undefined || isRecord(value.content))
  )
}

/**
 * The Request Body Object `requestBody` stands for in `document`: itself, or what its `$ref`
 * names, followed through further references. An entry of `components.requestBodies` may be a
 * Reference Object to another one, with a description of its own (#620), and swagger-parser's
 * `bundle` points a body the document uses twice at the place it first put it
 * (`#/paths/~1pets/post/requestBody`), so any reference inside the document is read. The
 * description of the reference nearest `requestBody` overrides the one it names, as OpenAPI
 * 3.1 says it should. The object the document holds is handed back, never a copy, unless
 * a description overrides its own.
 *
 * It never throws: a reference that names nothing (or a document other than this one), one that
 * names no Request Body Object and one that leads back to itself come back as
 * `{ ok: false, error }`, so a caller can stop before it emits a route that checks no body.
 */
export function resolveRequestBody(requestBody: RequestBody | Reference, document: OpenAPI) {
  const follow = (
    entry: unknown,
    description: string | undefined,
    refs: readonly string[],
  ): ResolvedRequestBody => {
    const ref = isRecord(entry) ? entry.$ref : undefined
    if (typeof ref !== 'string') {
      if (!isRequestBody(entry)) {
        const named = refs.at(-1)
        return {
          ok: false,
          error: `Not a Request Body Object${named === undefined ? '' : `: ${named}`}`,
        }
      }
      return { ok: true, value: description === undefined ? entry : { ...entry, description } }
    }
    if (refs.includes(ref)) {
      return { ok: false, error: `Cyclic request body reference: ${[...refs, ref].join(' -> ')}` }
    }
    const target = pointerTarget(document, ref)
    if (target === undefined) {
      return { ok: false, error: `Unresolved request body reference: ${ref}` }
    }
    const own =
      isRecord(entry) && typeof entry.description === 'string' ? entry.description : undefined
    return follow(target, description ?? own, [...refs, ref])
  }
  return follow(requestBody, undefined, [])
}
