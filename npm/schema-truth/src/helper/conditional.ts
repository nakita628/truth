import { isFalseSchema, isSchemaObject, isStringWireLocation } from '../guard/index.js'
import type { GenerateOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes } from '../utils/index.js'
import { isObjectType, SIBLING_OBJECT_KEYS } from './additional-beside.js'
import { definitionOf } from './default.js'
import { decidingKeywords, soleKeyword } from './not.js'
import type { SchemaDefinitions } from './schema.js'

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

/** The keywords that read an object's keys, and say nothing of any other value. */
const OBJECT_KEYWORDS: ReadonlySet<string> = new Set([
  ...SIBLING_OBJECT_KEYS,
  'additionalProperties',
  'unevaluatedProperties',
])

/** How a target writes the two sides of "an object", where its own reading differs. */
type ObjectForms = {
  /** An object, for a target whose `{ type: 'object' }` takes other values too. */
  readonly object?: JSONSchema
  /** Any value but an object, for a target with no `not`. */
  readonly others?: readonly JSONSchema[]
}

/** Whether `schema` describes the keys of an object and nothing else. */
function hasObjectKeywordsOnly(schema: JSONSchema) {
  return decidingKeywords(schema).every((key) => OBJECT_KEYWORDS.has(key))
}

/** Whether the generators read a node as an object though it has no `type`. */
function isReadAsObject(schema: JSONSchema) {
  return (
    schema.type === undefined &&
    (schema.properties !== undefined || isSchemaObject(schema.additionalProperties))
  )
}

/**
 * Whether every value that is not an object meets `schema`, as far as its keywords tell. One
 * that reads an object's keys says nothing of such a value (Core 2020-12 §10.3.2), and a
 * conditional says of it what the branch it takes does.
 */
function isMetByNonObjects(
  schema: JSONSchema | undefined,
  definitions: SchemaDefinitions | undefined,
): boolean {
  if (schema === undefined) return true
  if (isFalseSchema(schema)) return false
  const isMet = (part: JSONSchema | undefined) => isMetByNonObjects(part, definitions)
  const { $ref, allOf, anyOf, if: condition, then: consequent, else: alternative } = schema
  const { $ref: _ref, allOf: _all, anyOf: _any, if: _if, then: _then, else: _else, ...own } = schema
  if (!hasObjectKeywordsOnly(own)) return false
  if ($ref !== undefined) {
    const definition = definitionOf($ref, definitions)
    if (definition === undefined || !hasObjectKeywordsOnly(definition)) return false
  }
  if (allOf?.every(isMet) === false || anyOf?.some(isMet) === false) return false
  if (condition === undefined) return true
  if (isMet(condition)) return isMet(consequent)
  return isMet(alternative) && (isObjectType(condition) || isMet(consequent))
}

/**
 * A branch as it holds a value of any type. The generators read `properties` with no `type` as
 * an object, where JSON Schema lets any other value pass, so such a branch is the object its
 * keywords describe, or a value that is not one.
 */
function onAnyValue(
  branch: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  forms: ObjectForms,
): JSONSchema {
  // A boolean schema stays: nothing in it reads a type.
  if (!isSchemaObject(branch)) return branch
  const member = (schema: JSONSchema) => onAnyValue(schema, definitions, forms)
  // Of a list of types that holds `object` or `array` the generators read one type.
  if (
    typeof branch.type === 'object' &&
    branch.type.some((type) => /^(?:array|object)$/u.test(type))
  ) {
    return { anyOf: branch.type.map((type) => member({ ...branch, type })) }
  }
  if (branch.type !== undefined) {
    const isBare = isObjectType(branch) && soleKeyword(branch) === 'type'
    return isBare ? (forms.object ?? branch) : branch
  }
  const orOther = (object: JSONSchema): JSONSchema => ({
    anyOf: [object, ...(forms.others ?? [{ not: { type: 'object' } }])],
  })
  const { $ref, allOf, anyOf, oneOf, not } = branch
  if ($ref !== undefined) {
    const definition = definitionOf($ref, definitions)
    const isObject =
      definition !== undefined && isReadAsObject(definition) && hasObjectKeywordsOnly(definition)
    return isObject ? orOther(branch) : branch
  }
  const read: JSONSchema = {
    ...branch,
    ...(allOf !== undefined && { allOf: allOf.map(member) }),
    ...(anyOf !== undefined && { anyOf: anyOf.map(member) }),
    ...(oneOf !== undefined && { oneOf: oneOf.map(member) }),
    ...(not !== undefined && { not: member(not) }),
  }
  if (!isReadAsObject(branch)) return read
  // What the branch says beside the keys holds for every value, so it is a member of its own.
  const others = new Set(decidingKeywords(branch).filter((key) => !OBJECT_KEYWORDS.has(key)))
  const pick = (isPicked: (key: string) => boolean): JSONSchema =>
    Object.fromEntries(Object.entries(read).filter(([key]) => isPicked(key)))
  const object = orOther({ ...pick((key) => !others.has(key)), type: 'object' })
  return others.size === 0 ? object : { allOf: [object, pick((key) => others.has(key))] }
}

/**
 * The conditional of a node that may hold a value that is not an object, apart from the node
 * it sits on. `if` / `then` / `else` hold for any instance (JSON Schema 2020-12 core §10.2.2),
 * and only the object builders read them, so on a string, a number or an array they were left
 * out (#592), and with no `type` they held for an object alone (#723). `rest` is the node
 * without the conditional; the caller emits it, then checks the value against `condition` and
 * the branch it selects (`consequent` for `then`, `alternative` for `else`). `undefined` when
 * the node has no conditional to check, or goes to an object builder, which reads it: so does
 * a node with no `type` whose keywords say nothing of a value that is not an object, and any
 * node with no `type` in a query, header, path or cookie, whose branches read text (#724).
 */
export function conditionalOutsideObject(
  schema: JSONSchema,
  options?: GenerateOptions,
  forms: ObjectForms = {},
) {
  const definitions = options?.definitions
  const { if: condition, then: consequent, else: alternative } = schema
  if (condition === undefined) return undefined
  if (consequent === undefined && alternative === undefined) return undefined
  if (schema.properties !== undefined) return undefined
  if (normalizeTypes(schema.type).includes('object')) return undefined
  const isUntyped = schema.type === undefined
  if (isUntyped && (isReadAsObject(schema) || isMetByNonObjects(schema, definitions))) {
    return undefined
  }
  if (isUntyped && isStringWireLocation(options?.paramIn)) return undefined
  // `unevaluatedProperties` takes the keys a branch evaluates, so the two are read together.
  if (isUntyped && schema.unevaluatedProperties !== undefined) return undefined
  const {
    if: _if,
    then: _then,
    else: _else,
    'x-if-message': ifMessage,
    'x-then-message': thenMessage,
    'x-else-message': elseMessage,
    ...rest
  } = schema
  // The value has passed the node, so on a node of one type that takes no `null` a branch of
  // bare keywords (`{ maxLength: 1 }`) says the same with that type beside them, and is emitted
  // as the type's own check instead of a guarded one.
  const branchOf = (branch: JSONSchema) => {
    const read = onAnyValue(branch, definitions, forms)
    if (!isSchemaObject(read) || read.type !== undefined) return read
    if (typeof rest.type !== 'string' || rest.nullable === true) return read
    return UNTYPED_BRANCH_KEYS.some((key) => key in read) ? read : { type: rest.type, ...read }
  }
  // With no `type`, the node's own message stands in for the conditional's, as it does in the
  // check of an object (`untypedObjectChecks`).
  const nodeMessage = ifMessage ?? (isUntyped ? schema['x-error-message'] : undefined)
  return {
    rest,
    condition: branchOf(condition),
    consequent: consequent === undefined ? undefined : branchOf(consequent),
    alternative: alternative === undefined ? undefined : branchOf(alternative),
    thenMessage: thenMessage ?? nodeMessage,
    elseMessage: elseMessage ?? nodeMessage,
  }
}
