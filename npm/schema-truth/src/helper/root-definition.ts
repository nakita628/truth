import { ROOT_REFS } from '../constants/index.js'
import { isRootRef, isSchemaNode } from '../guard/index.js'
import type { JSONSchema, Ref } from '../parser/index.js'
import { rootDefinitionKey, schemaTypeName } from './document.js'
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
 * `#` is a reference like any other, and the document's plan takes the definition the root
 * is a `$ref` to as the root.
 *
 * A root that is one of the definitions already ({@link rootDefinitionKey}) is not added
 * again, and its own `#` needs no other name. Returns the document as given when no other
 * definition refers to the root.
 */
export function withRootDefinition(
  schema: JSONSchema,
  rootName: string,
  toName: (name: string) => string,
): JSONSchema {
  const { $defs, definitions, ...root } = schema
  const held = { ...definitions, ...$defs }
  const heldKey = rootDefinitionKey(schema, rootName, toName)
  const others = Object.entries(held).filter(([key]) => key !== heldKey)
  if (!others.some(([, definition]) => refersToRoot(definition))) return schema
  let rootKey = heldKey ?? rootName
  if (heldKey === undefined) {
    // The definition that has the name is another schema, and keeps it.
    for (let index = 2; Object.hasOwn(held, rootKey); index += 1) {
      rootKey = `${schemaTypeName(rootName)}${index}`
    }
  }
  const container = $defs === undefined && definitions !== undefined ? 'definitions' : '$defs'
  const ref: Ref = `#/${container}/${encodeURIComponent(rootKey)}`
  const refs = new Map(ROOT_REFS.map((rootRef) => [rootRef, ref]))
  const rewritten = rewriteRefs(heldKey === undefined ? { ...held, [rootKey]: root } : held, refs)
  if (!isSchemaNode(rewritten)) return schema
  return {
    ...(schema.title !== undefined && { title: schema.title }),
    $ref: ref,
    [container]: rewritten,
  }
}
