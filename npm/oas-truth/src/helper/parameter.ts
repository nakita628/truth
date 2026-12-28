import type { OpenAPI, Parameter, Reference } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'
import type { ReferenceKind } from './reference.js'
import { resolveReference } from './reference.js'

/** The locations a Parameter Object's `in` may name. */
const PARAMETER_LOCATIONS = [
  'path',
  'query',
  'header',
  'cookie',
] as const satisfies readonly Parameter['in'][]

/** Whether `value` is a location a Parameter Object's `in` may name. */
export function isParameterLocation(value: unknown): value is (typeof PARAMETER_LOCATIONS)[number] {
  return PARAMETER_LOCATIONS.some((location) => location === value)
}

/** How a parameter resolver names what it looks for, in what it reports. */
export const PARAMETER_KIND: ReferenceKind = { object: 'Parameter Object', reference: 'parameter' }

/**
 * Whether `value` has the shape of a Parameter Object: a `name`, an `in` it may name, and what
 * else it holds of its type. A `schema` may be a boolean, as any Schema Object of OpenAPI 3.1
 * may (#824).
 */
export function isParameter(value: unknown): value is Parameter {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    isParameterLocation(value.in) &&
    (value.description === undefined || typeof value.description === 'string') &&
    (value.required === undefined || typeof value.required === 'boolean') &&
    (value.schema === undefined || typeof value.schema === 'boolean' || isRecord(value.schema)) &&
    (value.content === undefined || isRecord(value.content))
  )
}

/**
 * The Parameter Object `parameter` stands for in `document`: itself, or what its `$ref` names,
 * followed through further references. An entry of `components.parameters` may be a Reference
 * Object to another one, with a description of its own (#642), and swagger-parser's `bundle`
 * points a parameter the document uses twice at the place it first put it, so any reference
 * inside the document is read. The description of the reference nearest `parameter` overrides
 * the one it names, as OpenAPI 3.1 says it should. The object the document holds is handed
 * back, never a copy, unless a description overrides its own.
 *
 * It never throws: a reference that names nothing (or a document other than this one), one that
 * names no Parameter Object and one that leads back to itself come back as
 * `{ ok: false, error }`, so a caller can stop before it emits a route that leaves the
 * parameter unchecked.
 */
export function resolveParameter(parameter: Parameter | Reference, document: OpenAPI) {
  return resolveReference(parameter, document, isParameter, PARAMETER_KIND)
}
