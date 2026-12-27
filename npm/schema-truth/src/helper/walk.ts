import { isDefinitionKeyword, isRecord } from '../guard/index.js'
import { DATA_KEYWORDS } from './hoist-refs.js'

/** Keywords whose value maps names to schemas, so a name in it is no keyword. */
const NAMED_SCHEMAS: ReadonlySet<string> = new Set([
  '$defs',
  'definitions',
  'dependentSchemas',
  'patternProperties',
  'properties',
])

/** What a walk descends into, and what it yields. */
export type WalkOptions = {
  /** Leave data alone: what a `const`, `default`, `enum` or `example` holds is no schema. */
  readonly skipData?: boolean
  /** Leave `definitions` / `$defs` alone: only the body of each node is walked. */
  readonly skipDefinitions?: boolean
  /** Leave `properties` alone: what an object's keys hold is not walked. */
  readonly skipProperties?: boolean
  /** Descend into the root without yielding it. */
  readonly skipRoot?: boolean
  /** A node the walk yields but does not descend into. */
  readonly prune?: (node: { readonly [k: string]: unknown }) => boolean
}

/**
 * Every object node under `root`, depth first, the root first.
 *
 * Arrays are descended into but never yielded: a combinator list is a list of schemas,
 * not a schema. This is the one traversal every "does the document contain ..." question
 * is asked through, so the questions stay one line each and agree on what a node is.
 *
 * @yields each object node, parents before children
 */
export function* walkSchema(root: unknown, options?: WalkOptions) {
  const stack: unknown[] = [root]
  const maps = new Set<unknown>()
  let isRoot = true
  while (stack.length > 0) {
    const node = stack.pop()
    if (!isRecord(node)) continue
    if (Array.isArray(node)) {
      for (const item of node) stack.push(item)
      continue
    }
    const yielded = !(isRoot && options?.skipRoot === true)
    isRoot = false
    if (yielded) {
      yield node
      if (options?.prune?.(node) === true) continue
    }
    const isMap = maps.has(node)
    for (const [key, value] of Object.entries(node)) {
      if (options?.skipData === true && !isMap && DATA_KEYWORDS.has(key)) continue
      if (!isMap && NAMED_SCHEMAS.has(key)) maps.add(value)
      if (options?.skipDefinitions === true && isDefinitionKeyword(key)) continue
      if (options?.skipProperties === true && key === 'properties') continue
      if (isRecord(value)) stack.push(value)
    }
  }
  return undefined
}

/** Whether any node under `root` carries one of `keywords`. */
export function hasKeyword(root: unknown, keywords: readonly string[]) {
  for (const node of walkSchema(root)) {
    if (keywords.some((keyword) => keyword in node)) return true
  }
  return false
}

/**
 * Whether a schema (at any depth) uses the JSON Schema conditional keywords
 * (`if` / `then` / `else`), so a generator that drops them can leave a marker.
 */
export function hasIfThenElse(schema: unknown) {
  return hasKeyword(schema, ['if', 'then', 'else'])
}

/**
 * Whether a schema (at any depth) uses the JSON Schema `not` keyword. The TypeBox
 * generator drops the keyword (a bare `not` falls back to `Type.Any()`) because TypeBox v1
 * has no runtime `Type.Not(...)` and `Value.Check` does not evaluate `not`.
 */
export function hasNotKeyword(schema: unknown) {
  return hasKeyword(schema, ['not'])
}
