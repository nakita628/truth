import type { OpenAPI, Reference, RequestBody } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import { resolveReference } from './reference.js'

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
  return resolveReference(requestBody, document, isRequestBody, {
    object: 'Request Body Object',
    reference: 'request body',
  })
}
