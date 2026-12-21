import { ownValue, safeDecode } from 'schema-truth'

import { isRecord } from '../utils/index.js'

/** What {@link resolveReference} gives: the object a chain of references names, or why none. */
export type Resolved<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string }

/** How {@link resolveReference} names the object it looks for, in what it reports. */
export type ReferenceKind = {
  /** The object, as in `Not a Request Body Object`. */
  readonly object: string
  /** The reference, as in `Cyclic request body reference`. */
  readonly reference: string
}

/**
 * What the local reference `ref` names in `document`, or `undefined` when it names nothing.
 * The URI fragment is percent-decoded, then read as an RFC 6901 JSON pointer, where `~1` is
 * `/` and `~0` is `~`.
 */
export function pointerTarget(document: unknown, ref: string) {
  if (!ref.startsWith('#/')) return undefined
  return safeDecode(ref.slice(2))
    .split('/')
    .map((token) => token.replaceAll('~1', '/').replaceAll('~0', '~'))
    .reduce<unknown>((node, token) => {
      if (Array.isArray(node)) {
        const items: readonly unknown[] = node
        return /^(?:0|[1-9]\d*)$/u.test(token) ? items[Number(token)] : undefined
      }
      return isRecord(node) ? ownValue(node, token) : undefined
    }, document)
}

/**
 * The object `entry` stands for in `document`: itself, or what its `$ref` names, followed
 * through further references to an object `isTarget` takes. Any reference inside the document
 * is read, as swagger-parser's `bundle` points an object the document uses twice at the place
 * it first put it. The description of the reference nearest `entry` overrides the one it
 * names, as OpenAPI 3.1 says a Reference Object's does. The object the document holds is handed
 * back, never a copy, unless a description overrides its own.
 *
 * It never throws: a reference that names nothing (or a document other than this one), one that
 * names an object `isTarget` refuses and one that leads back to itself come back as
 * `{ ok: false, error }`.
 */
export function resolveReference<T extends { readonly description?: string }>(
  entry: unknown,
  document: unknown,
  isTarget: (value: unknown) => value is T,
  kind: ReferenceKind,
) {
  const follow = (
    current: unknown,
    description: string | undefined,
    refs: readonly string[],
  ): Resolved<T> => {
    const ref = isRecord(current) ? current.$ref : undefined
    if (typeof ref !== 'string') {
      if (!isTarget(current)) {
        const named = refs.at(-1)
        return {
          ok: false,
          error: `Not a ${kind.object}${named === undefined ? '' : `: ${named}`}`,
        }
      }
      return {
        ok: true,
        value: description === undefined ? current : { ...current, description },
      }
    }
    if (refs.includes(ref)) {
      return {
        ok: false,
        error: `Cyclic ${kind.reference} reference: ${[...refs, ref].join(' -> ')}`,
      }
    }
    const target = pointerTarget(document, ref)
    if (target === undefined) {
      return { ok: false, error: `Unresolved ${kind.reference} reference: ${ref}` }
    }
    const own =
      isRecord(current) && typeof current.description === 'string' ? current.description : undefined
    return follow(target, description ?? own, [...refs, ref])
  }
  return follow(entry, undefined, [])
}
