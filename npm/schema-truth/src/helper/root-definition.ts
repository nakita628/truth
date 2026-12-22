import { ROOT_REFS } from '../constants/index.js'
import { isRootRef, isSchemaNode } from '../guard/index.js'
import type { JSONSchema, Ref } from '../parser/index.js'
import { DATA_KEYWORDS, rewriteRefs } from './hoist-refs.js'

/** Whether a schema refers to the whole document (`$ref: "#"`) anywhere in it. */
function refersToRoot(node: unknown): boolean {
  if (Array.isArray(node)) return node.some(refersToRoot)
  if (typeof node !== 'object' || node === null) return false
  return Object.entries(node).some(([key, value]) =>
    key === '$ref'
      ? typeof value === 'string' && isRootRef(value)
      : !DATA_KEYWORDS.has(key) && refersToRoot(value),
  )
}

/**
 * The document with its root as a definition of its own name, when a definition refers to
 * the root (#560).
 *
 * `$ref: "#"` names the whole document wherever it is written (JSON Schema 2020-12 §8.2.3: a
 * `$defs` member without an `$id` belongs to the root's resource). The generators emit each
 * definition under its own name and the root after them, so a definition could not name the
 * root: its `#` was read as the definition itself. With the root among the definitions, a
 * `#` is a reference like any other, and the document's plan takes the definition that
 * shares the root's name as the root.
 *
 * Returns the document as given when no definition refers to the root, or when a
 * definition `toName` declares under the root's name is there already.
 */
export function withRootDefinition(
  schema: JSONSchema,
  rootName: string,
  toName: (name: string) => string,
): JSONSchema {
  const { $defs, definitions, ...root } = schema
  const held = { ...definitions, ...$defs }
  const declared = Object.keys(held).some((name) => toName(name) === rootName)
  if (declared || !refersToRoot(Object.values(held))) return schema
  const container = $defs === undefined && definitions !== undefined ? 'definitions' : '$defs'
  const ref: Ref = `#/${container}/${encodeURIComponent(rootName)}`
  const refs = new Map(ROOT_REFS.map((rootRef) => [rootRef, ref]))
  const rewritten = rewriteRefs({ ...held, [rootName]: root }, refs)
  if (!isSchemaNode(rewritten)) return schema
  return {
    ...(schema.title !== undefined && { title: schema.title }),
    $ref: ref,
    [container]: rewritten,
  }
}
