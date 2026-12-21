import { analyzeGraph } from 'schema-truth'

import type { Ref, Schema } from '../openapi/index.js'
import { isRecord } from '../utils/index.js'

/** Whether `value` holds further values: an object or an array. */
function isHolder(value: unknown): value is object {
  return isRecord(value) || Array.isArray(value)
}

/** A value read out of a schema as the schema it is: an object always is one. */
function isSchema(value: unknown): value is Schema {
  return isRecord(value)
}

/**
 * `value` with each recursion it holds as an object written out. `cycles` holds every value
 * that leads back to itself, and `references` the `$ref` of each of them that
 * `components.schemas` names. An edge to a named one is that reference. Any other value of
 * `cycles` is written once, and an edge that leads to it again is left open (`{}`): nothing
 * names where it leads. `written` holds the values of `cycles` written so far, the one the
 * walk starts from included. Every other value is kept, and one that holds no recursion comes
 * back itself: `clear` holds those, so a value two places share is read once.
 */
function withoutRecursion(
  value: unknown,
  cycles: ReadonlyMap<object, unknown>,
  references: ReadonlyMap<unknown, Ref> | undefined,
  written: Set<object>,
  clear: Set<unknown>,
): unknown {
  if (!isHolder(value) || clear.has(value)) return value
  const original: readonly (readonly [string, unknown])[] = Object.entries(value)
  const entries = original.map(([key, held]) => {
    const reference = references?.get(held)
    if (reference !== undefined) return [key, { $ref: reference }] as const
    if (isHolder(held) && cycles.has(held)) {
      if (written.has(held)) return [key, {}] as const
      written.add(held)
    }
    return [key, withoutRecursion(held, cycles, references, written, clear)] as const
  })
  if (entries.every(([, held], index) => held === original[index]?.[1])) {
    clear.add(value)
    return value
  }
  return Array.isArray(value) ? entries.map(([, held]) => held) : Object.fromEntries(entries)
}

const recursions = new WeakMap<
  object,
  {
    readonly schemas: { readonly [k: string]: Schema }
    readonly references: ReadonlyMap<unknown, Ref>
  }
>()

/**
 * What `components.schemas` holds as recursion: the `$ref` of each schema that leads back to
 * itself as an object, and the schemas with every such recursion written out. Built once for
 * a `schemas` object.
 */
function recursionOf(schemas: { readonly [k: string]: Schema }) {
  const known = recursions.get(schemas)
  if (known !== undefined) return known
  const { cycles } = analyzeGraph<object>(Object.values(schemas).filter(isHolder), (value) =>
    Object.values(value).filter(isHolder),
  )
  // The first key that holds a schema names it. A reader of the reference percent-decodes the
  // name and splits the pointer at `/`, so those two characters are escaped.
  const references = new Map(
    Object.entries(schemas)
      .toReversed()
      .flatMap(([key, schema]) =>
        cycles.has(schema)
          ? [
              [
                schema,
                `#/components/schemas/${key.replaceAll('%', '%25').replaceAll('/', '%2F')}` as const,
              ] as const,
            ]
          : [],
      ),
  )
  const clear = new Set<unknown>()
  const found = {
    references,
    schemas:
      cycles.size === 0
        ? schemas
        : Object.fromEntries(
            Object.entries(schemas).map(([key, schema]) => {
              const held = withoutRecursion(schema, cycles, references, new Set([schema]), clear)
              return [key, isSchema(held) ? held : schema]
            }),
          ),
  }
  recursions.set(schemas, found)
  return found
}

/**
 * `components.schemas` with no schema that refers back to itself as an object, as a
 * dereferenced document holds one (`s.properties.self = s`): oas-truth and the generators
 * recurse through every value of a schema, annotations and `x-` keys included, and would not
 * stop (#244). A recursion that leads back to a schema `components.schemas` names is written
 * as the `$ref` it was before the document was dereferenced, and a declaration is made lazy
 * for it as for any recursive reference. One that leads back to anything else has no name to
 * be written by: the value is written once, and left open (`{}`) where it is reached again.
 * A value shared between two places is not a recursion, and `schemas` that hold none come back
 * themselves.
 */
export function acyclicSchemas(schemas: { readonly [k: string]: Schema }) {
  return recursionOf(schemas).schemas
}

/**
 * An inline schema with no recursion held as an object, read against `components.schemas` as
 * {@link acyclicSchemas} reads them: a schema `schemas` names as recursive is the `$ref` to
 * it wherever the inline schema reaches it, itself included.
 */
export function acyclicSchema(
  schema: Schema,
  schemas: { readonly [k: string]: Schema } | undefined,
): Schema {
  const references = schemas === undefined ? undefined : recursionOf(schemas).references
  const reference = references?.get(schema)
  if (reference !== undefined) return { $ref: reference }
  // A named recursion is written as its reference, so the walk stops at one.
  const { cycles } = analyzeGraph<object>([schema], (value) =>
    Object.values(value)
      .filter(isHolder)
      .filter((held) => references?.has(held) !== true),
  )
  if (cycles.size === 0 && (references === undefined || references.size === 0)) return schema
  const held = withoutRecursion(schema, cycles, references, new Set([schema]), new Set())
  return isSchema(held) ? held : schema
}
