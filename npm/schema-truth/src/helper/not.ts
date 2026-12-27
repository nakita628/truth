import { hasCombinator, isNullable, isPrimitive, isSchemaObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes } from '../utils/index.js'
import { bigintLiteral } from './bigint.js'

/** Whether the schema's values are bigints (`int64`, `uint64`, `bigint`). */
export function isBigintFormat(schema: JSONSchema) {
  return schema.format === 'int64' || schema.format === 'uint64' || schema.format === 'bigint'
}

/** A value as a TypeScript literal. Numbers of a bigint schema are `0n`, not `0`. */
function literal(value: unknown, bigint: boolean) {
  if (bigint && typeof value === 'number' && Number.isInteger(value)) return bigintLiteral(value)
  return JSON.stringify(value)
}

/**
 * An `enum` as an array literal. A bigint schema's numbers are bigint literals, so
 * `[0n].includes(val)` type-checks and rejects `0n`; `[0].includes(0n)` is both a
 * type error and always false.
 */
export function valueListLiteral(values: readonly unknown[], bigint: boolean) {
  if (!bigint) return JSON.stringify(values)
  return `[${values.map((value) => literal(value, true)).join(',')}]`
}

/** The `not` predicate bodies by `type`, over a value bound to `param`. */
function notTypeBody(type: string, param: string) {
  switch (type) {
    case 'string':
    case 'number':
    case 'boolean':
      return `typeof ${param} !== '${type}'`
    case 'integer':
      return `typeof ${param} !== 'number' || !globalThis.Number.isInteger(${param})`
    case 'array':
      return `!globalThis.Array.isArray(${param})`
    case 'object':
      return `typeof ${param} !== 'object' || ${param} === null || globalThis.Array.isArray(${param})`
    case 'null':
      return `${param} !== null`
    default:
      return undefined
  }
}

/** The keys of a schema that say nothing about which values it takes. */
const ANNOTATION_KEYS: ReadonlySet<string> = new Set([
  'title',
  'description',
  '$comment',
  '$id',
  '$schema',
  '$defs',
  'definitions',
  'default',
  'deprecated',
  'example',
  'examples',
  'readOnly',
  'writeOnly',
])

/** The keywords of `schema` that decide which values it takes: no annotation, no `x-` extension. */
export function decidingKeywords(schema: object) {
  return Object.keys(schema).filter((key) => !ANNOTATION_KEYS.has(key) && !key.startsWith('x-'))
}

/**
 * The one keyword of `schema` that decides which values it takes, or `undefined` when it
 * has none or several. A `not` is refused only by a value its whole schema takes (JSON
 * Schema 2020-12 core §10.2.1.4), so a shortcut that reads one keyword (`type`, `const`,
 * `enum`) holds only when that keyword stands alone: `{ type: 'string', maxLength: 1 }`
 * takes `"a"` and not `"ab"` (#591).
 */
export function soleKeyword(schema: JSONSchema) {
  const keys = decidingKeywords(schema)
  return keys.length === 1 ? keys[0] : undefined
}

/**
 * The members of an `allOf` without the `not` that stands beside a combinator of theirs, or of
 * an `allOf` in them, and the schemas that had one. A `not` holds for the value of the whole
 * `allOf` (Core 2020-12 §10.2.1.1), so a target that reads a member on what the ones before it
 * left of the value checks it ahead of them all (#723). A nullable member takes `null` whatever
 * its `not` says, so what comes out of one is nullable too.
 */
export function splitMemberNots(allOf: readonly JSONSchema[]): {
  readonly members: readonly JSONSchema[]
  readonly owners: readonly JSONSchema[]
} {
  const parts = allOf.map((member) => {
    const nested = member.allOf === undefined ? undefined : splitMemberNots(member.allOf)
    const held = nested === undefined ? member : { ...member, allOf: nested.members }
    const { not, 'x-not-message': _message, ...open } = held
    const isOwner = not !== undefined && hasCombinator(open)
    const owners = [...(isOwner ? [member] : []), ...(nested?.owners ?? [])]
    return {
      member: isOwner ? open : held,
      owners: isNullable(member) ? owners.map((owner) => ({ ...owner, nullable: true })) : owners,
    }
  })
  return {
    members: parts.map(({ member }) => member),
    owners: parts.flatMap(({ owners }) => owners),
  }
}

/** Keywords that count the keys of an object, or hold ones it may not declare. */
const KEY_KEYWORDS = [
  'minProperties',
  'maxProperties',
  'propertyNames',
  'patternProperties',
  'additionalProperties',
  'unevaluatedProperties',
  '$ref',
  'const',
  'enum',
] as const

/** Whether `schema` asks for a key that is not among `declared`, or for one it may not name. */
function readsOtherKeys(schema: JSONSchema, declared: ReadonlySet<string>): boolean {
  if (!isSchemaObject(schema)) return false
  if (KEY_KEYWORDS.some((key) => schema[key] !== undefined)) return true
  const { dependentRequired = {}, dependentSchemas = {} } = schema
  const keys = [
    ...(schema.required ?? []),
    ...Object.keys(schema.properties ?? {}),
    ...Object.keys(dependentRequired),
    ...Object.values(dependentRequired).flat(),
    ...Object.keys(dependentSchemas),
  ]
  const members = [
    ...(schema.allOf ?? []),
    ...(schema.anyOf ?? []),
    ...(schema.oneOf ?? []),
    ...Object.values(dependentSchemas),
    ...[schema.not, schema.if, schema.then, schema.else].filter((member) => member !== undefined),
  ]
  return (
    keys.some((key) => !declared.has(key)) ||
    members.some((member) => readsOtherKeys(member, declared))
  )
}

/**
 * The node a `not` stands on, open when the `not` asks for a key the object does not declare.
 * Zod, Valibot and Effect drop such a key as they read the object, ahead of the check, unless
 * the object says it takes others (#767), which is what it says by default.
 */
export function withKeysOfNot(node: JSONSchema, not: JSONSchema): JSONSchema {
  const isOpen = node.additionalProperties === undefined && node.unevaluatedProperties === undefined
  const isObject = node.type === 'object' || node.properties !== undefined
  if (!isOpen || !isObject) return node
  return readsOtherKeys(not, new Set(Object.keys(node.properties ?? {})))
    ? { ...node, additionalProperties: true }
    : node
}

/**
 * The predicate refusing what a `not` schema describes, as the source of an arrow over
 * `param` (declared as `parameter`, which may carry a type annotation): a `const` is
 * refused by value, a `type` by its runtime check, a list of types by every check at
 * once. `bigint` spells a numeric `const` as a bigint literal. `undefined` for a `not`
 * these shared cases do not cover: a `const` that is an object or an array, which `!==`
 * compares by reference, an `enum`, a combinator, or a keyword with others beside it
 * ({@link soleKeyword}), which each generator reads through its own parser.
 */
export function notPredicate(
  inner: JSONSchema,
  param: string,
  parameter: string = param,
  bigint = false,
) {
  const sole = soleKeyword(inner)
  if (sole === 'const' && isPrimitive(inner.const)) {
    return `(${parameter}) => ${param} !== ${literal(inner.const, bigint)}`
  }
  if (sole !== 'type') return undefined
  // A bigint is an integer of these formats, and no `number`.
  const isNumeric = normalizeTypes(inner.type).some(
    (type) => type === 'integer' || type === 'number',
  )
  if (bigint && isNumeric) return undefined
  if (typeof inner.type === 'string') {
    const body = notTypeBody(inner.type, param)
    return body === undefined ? undefined : `(${parameter}) => ${body}`
  }
  if (Array.isArray(inner.type)) {
    const bodies = normalizeTypes(inner.type)
      .map((typeName) => notTypeBody(typeName, param))
      .filter((body) => body !== undefined)
      .map((body) => `(${body})`)
    if (bodies.length > 0) return `(${parameter}) => ${bodies.join(' && ')}`
  }
  return undefined
}
