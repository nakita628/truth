import { ANCHOR_REF_PATTERN, DEFINITION_POINTER_PATTERN } from '../constants/index.js'
import { isRootRef } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { analyzeGraph, safeDecode } from '../utils/index.js'
import { decodePointerToken } from './pointer.js'
import { collectDefinitions } from './schema.js'
import { walkSchema } from './walk.js'

/**
 * The definition a local `$ref` names, in any form the generators understand:
 * `#/definitions/X`, `#/$defs/X` and the bare `#X` shorthand, decoded as the other readers of
 * a `$ref` read it. The shorthand is no JSON Pointer, so its `~` is no escape. `undefined` for
 * the whole-document reference and for a pointer into a sub-schema.
 */
export function localDefinitionName(ref: string) {
  const token = DEFINITION_POINTER_PATTERN.exec(ref)?.groups?.name
  if (token !== undefined) return decodePointerToken(token)
  const anchor = ANCHOR_REF_PATTERN.exec(ref)?.groups?.name
  return anchor === undefined ? undefined : safeDecode(anchor)
}

/**
 * Collect the local definition names a schema refers to. Nested `definitions`/`$defs`
 * are not traversed: only references reachable from the schema body count as edges.
 */
function collectLocalRefs(schema: JSONSchema) {
  const refs = new Set<string>()
  for (const node of walkSchema(schema, { skipDefinitions: true })) {
    if (typeof node.$ref !== 'string') continue
    const name = localDefinitionName(node.$ref)
    if (name !== undefined) refs.add(name)
  }
  return [...refs]
}

/**
 * True when a schema body refers back to itself, ignoring anything nested
 * under `definitions`/`$defs`.
 *
 * By default only a whole-document reference (`$ref: "#"` or `""`) counts.
 * Pass `isSelfRef` to also recognise a named reference that resolves back to
 * the schema being emitted — an OpenAPI component referencing its own
 * `#/components/schemas/...` entry, for instance.
 */
export function hasRootSelfReference(
  schema: JSONSchema,
  isSelfRef: (ref: string) => boolean = isRootRef,
) {
  for (const node of walkSchema(schema, {
    skipData: true,
    skipDefinitions: true,
    skipRoot: true,
  })) {
    if (typeof node.$ref === 'string' && isSelfRef(node.$ref)) return true
  }
  return false
}

/**
 * Names of the local definitions that take part in a `$ref` cycle — either a
 * self loop (`A -> A`) or a mutual one (`A -> B -> A`): every definition that leads
 * back to itself, in whatever order the document writes them.
 *
 * Generators that cannot express a cycle with plain `const` declarations (a
 * later definition would be referenced before initialisation) use this to
 * switch those definitions over to a by-name construct instead.
 *
 * @example
 * ```ts
 * cyclicDefinitionNames({
 *   $defs: {
 *     A: { properties: { b: { $ref: '#/$defs/B' } } },
 *     B: { properties: { a: { $ref: '#/$defs/A' } } },
 *   },
 * }) // Set { 'A', 'B' }
 * ```
 */
export function cyclicDefinitionNames(schema: JSONSchema) {
  const definitions = collectDefinitions(schema)
  const edges = new Map(
    Object.entries(definitions).map(([name, definition]) => [
      name,
      collectLocalRefs(definition).filter((ref) => Object.hasOwn(definitions, ref)),
    ]),
  )
  // A name is on a cycle when the component it closes holds another name, or leads to itself.
  return new Set(analyzeGraph(edges.keys(), (name) => edges.get(name) ?? []).cycles.keys())
}
