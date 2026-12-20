import type { OpenAPI, Reference, Responses } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import type { ReferenceKind } from './reference.js'
import { resolveReference } from './reference.js'

/** How a response resolver names what it looks for, in what it reports. */
export const RESPONSE_KIND: ReferenceKind = { object: 'Response Object', reference: 'response' }

/** Whether `value` has the shape of a Response Object: what it holds has its type. */
export function isResponse(value: unknown): value is Responses {
  return (
    isRecord(value) &&
    (value.summary === undefined || typeof value.summary === 'string') &&
    (value.description === undefined || typeof value.description === 'string') &&
    (value.content === undefined || isRecord(value.content)) &&
    (value.headers === undefined || isRecord(value.headers)) &&
    (value.links === undefined || isRecord(value.links))
  )
}

/**
 * The Response Object `response` stands for in `document`: itself, or what its `$ref` names,
 * followed through further references. An entry of `components.responses` may be a Reference
 * Object to another one, with a description of its own (#657), and swagger-parser's `bundle`
 * points a response the document uses twice at the place it first put it, so any reference
 * inside the document is read. The description of the reference nearest `response` overrides
 * the one it names, as OpenAPI 3.1 says it should. The object the document holds is handed
 * back, never a copy, unless a description overrides its own.
 *
 * It never throws: a reference that names nothing (or a document other than this one), one that
 * names no Response Object and one that leads back to itself come back as
 * `{ ok: false, error }`, so a caller can stop before it emits a route that checks no body.
 */
export function resolveResponse(response: Responses | Reference, document: OpenAPI) {
  return resolveReference(response, document, isResponse, RESPONSE_KIND)
}
