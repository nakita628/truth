import { DEFAULT_ROOT_NAME, DEFINITION_REF_PREFIXES } from '../constants/index.js'
import { isDeepLocalPointer, isRootRef } from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import { safeDecode } from '../utils/index.js'
import { schemaConstNamer } from './document.js'
import { resolveOpenAPIRef } from './identifier.js'
import { decodePointerToken } from './pointer.js'

/**
 * Resolves a `$ref` for the Zod, Valibot and Effect generators, which name declarations
 * alike: a definition is the `const` `NameSchema`, reached by its identifier when a single
 * schema is emitted under the default root name, and through a thunk everywhere else.
 *
 * The `kind` says how the declaration is reached from the node being emitted: `lazy` through
 * a deferred thunk (`z.lazy`, `v.lazy`, `Schema.suspend`), `value` by its identifier because
 * it is known to be initialised first, `unknown` for a pointer into a sub-schema, which has
 * no declaration of its own, and `any` for a `$ref` the generators do not follow.
 */
export function refTarget(
  ref: string,
  rootName: string,
  isDocument: boolean,
  options: EmitOptions | undefined,
) {
  if (isRootRef(ref)) return { kind: 'lazy', name: rootName } as const
  if (isDeepLocalPointer(ref)) return { kind: 'unknown' } as const
  if (options?.openapi) {
    const resolved = resolveOpenAPIRef(ref)
    if (resolved) {
      return resolved === rootName || isDocument
        ? ({ kind: 'lazy', name: resolved } as const)
        : ({ kind: 'value', name: resolved } as const)
    }
  }
  const toName = schemaConstNamer(options?.openapi, options?.constNames)
  const declared = (name: string) => {
    if (name === rootName || isDocument) return { kind: 'lazy', name } as const
    if (rootName === DEFAULT_ROOT_NAME) return { kind: 'value', name } as const
    return { kind: 'lazy', name } as const
  }
  for (const prefix of DEFINITION_REF_PREFIXES) {
    if (ref.startsWith(prefix)) {
      return declared(toName(decodePointerToken(ref.slice(prefix.length))))
    }
  }
  if (ref.startsWith('#')) {
    const refName = safeDecode(ref.slice(1))
    return refName === '' ? ({ kind: 'lazy', name: rootName } as const) : declared(toName(refName))
  }
  if (ref.includes('#')) return { kind: 'unknown' } as const
  if (ref.startsWith('http')) {
    const last = ref.split('/').at(-1)
    if (last) return { kind: 'value', name: last.replace(/\.json$/, '') } as const
  }
  return { kind: 'any' } as const
}
