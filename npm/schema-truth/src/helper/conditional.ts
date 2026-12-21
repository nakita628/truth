import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes } from '../utils/index.js'

/** The keywords under which a branch is more than checks on one type of value. */
const UNTYPED_BRANCH_KEYS = [
  '$ref',
  'allOf',
  'anyOf',
  'oneOf',
  'not',
  'const',
  'enum',
  'if',
] as const

/**
 * A branch of the conditional as the node's own type reads it. The value has passed the
 * node, so on a node of one type that takes no `null` a branch of bare keywords
 * (`{ maxLength: 1 }`) says the same with that type beside them, and is emitted as the
 * type's own check instead of a guarded one. Any other branch is left as written.
 */
function branchOf(node: JSONSchema, branch: JSONSchema | undefined) {
  if (branch === undefined || typeof branch !== 'object') return branch
  if (typeof node.type !== 'string' || node.nullable === true) return branch
  if (branch.type !== undefined || UNTYPED_BRANCH_KEYS.some((key) => key in branch)) return branch
  return { type: node.type, ...branch }
}

/**
 * The conditional of a node whose `type` names no object, apart from the node it sits on.
 * `if` / `then` / `else` hold for any instance (JSON Schema 2020-12 core §10.2.2), and only
 * the object builders read them, so on a string, a number or an array they were left out
 * (#592). `rest` is the node without the conditional; the caller emits it, then checks the
 * value against `condition` and the branch it selects (`consequent` for `then`,
 * `alternative` for `else`). `undefined` when the node has no conditional to check, or
 * goes to an object builder, which reads it.
 */
export function conditionalOutsideObject(schema: JSONSchema) {
  const { if: condition, then: consequent, else: alternative } = schema
  if (condition === undefined) return undefined
  if (consequent === undefined && alternative === undefined) return undefined
  if (schema.type === undefined || schema.properties !== undefined) return undefined
  if (normalizeTypes(schema.type).includes('object')) return undefined
  const {
    if: _if,
    then: _then,
    else: _else,
    'x-if-message': ifMessage,
    'x-then-message': thenMessage,
    'x-else-message': elseMessage,
    ...rest
  } = schema
  return {
    rest,
    condition: branchOf(rest, condition) ?? condition,
    consequent: branchOf(rest, consequent),
    alternative: branchOf(rest, alternative),
    thenMessage: thenMessage ?? ifMessage,
    elseMessage: elseMessage ?? ifMessage,
  }
}
