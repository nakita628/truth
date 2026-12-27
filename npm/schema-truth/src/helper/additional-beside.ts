import { ALL_CODE_EXTENSION_KEYS } from '../constants/index.js'
import { isDefaultOnlyMember, isJSONValue, isRecord } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes } from '../utils/index.js'
import { coerceDefault, definitionOf } from './default.js'
import { decidingKeywords } from './not.js'
import { isWithinTypes } from './sanitize.js'
import type { SchemaDefinitions } from './schema.js'
import { evaluatedProperties, withoutShadowedUnevaluated } from './unevaluated.js'

/**
 * The keywords that wrap the whole node (its default, fallbacks, brand, code extensions and
 * metadata), which stay on the node rather than on the member that keeps its combinator.
 */
const NODE_WRAPPER_KEYS: ReadonlySet<string> = new Set([
  'default',
  'title',
  'description',
  'examples',
  'example',
  'deprecated',
  'externalDocs',
  'readOnly',
  'writeOnly',
  'x-catch',
  'x-prefault',
  'x-fallback',
  'x-brand',
  'x-readonly',
  'x-superRefine',
  ...ALL_CODE_EXTENSION_KEYS,
])

/** The JSON types other than `object`: what `not: { type: 'object' }` takes, spelled out. */
export const OTHER_TYPES = ['string', 'number', 'boolean', 'null', 'array'] as const

/** The names, each with no constraint of its own. */
function unconstrained(names: readonly string[]) {
  return Object.fromEntries(names.map((name) => [name, {}]))
}

/** Whether `additionalProperties` refuses nothing: `true` or an empty schema. */
function isUnrestrictive(additionalProperties: JSONSchema['additionalProperties']) {
  return (
    additionalProperties === true ||
    (typeof additionalProperties === 'object' && Object.keys(additionalProperties).length === 0)
  )
}

/**
 * A node with `allOf` / `anyOf` / `oneOf` and an `additionalProperties` that refuses
 * something beside it, as an `allOf` of the node without that keyword and a member that
 * holds it as `unevaluatedProperties`, as JSON Schema reads it (#138). The member names the
 * node's own `properties` and `patternProperties` with no constraint of their own, so only
 * the keys those leave are held to `additionalProperties`; whether the named keys meet
 * their own schemas is up to the node. A value that is not an object passes the member, as
 * `additionalProperties` reads objects only. An `unevaluatedProperties` that
 * `additionalProperties` shadows is left out, and the node's default, fallbacks, brand,
 * code extensions and metadata wrap the whole `allOf`. Its default (its own, or an `allOf`
 * member that only carries one) is read against the node as written, before the split
 * hides `additionalProperties` from it, and the wrapper keeps the node's `type` and
 * `nullable` so the default it reads again stays as read. `undefined` when the node has no
 * such pair.
 */
export function additionalBesideCombinator(
  schema: JSONSchema,
  definitions?: SchemaDefinitions,
  // How the member is written:
  // - `union`: beside the values that are not objects, in an `anyOf`.
  // - `input`: for a target whose key check reads the input ahead of the member's own
  //   schema and passes what is not an object (Zod, Valibot, Effect). That schema takes any
  //   value, and an object with its keys left out, so a refused key is the member's only
  //   issue and is reported as it is, at its key; in a union it was lost in the union's (#333).
  // - `plain`: for a target with no `not` and whose `unevaluatedProperties` reads the whole
  //   intersection (TypeBox, #308): a plain closed object, whose `additionalProperties` sees
  //   only the keys named in it, beside one member for each other JSON type.
  shape: 'union' | 'input' | 'plain' = 'union',
): JSONSchema | undefined {
  const { additionalProperties } = schema
  if (additionalProperties === undefined || isUnrestrictive(additionalProperties)) return undefined
  if (schema.allOf === undefined && schema.anyOf === undefined && schema.oneOf === undefined) {
    return undefined
  }
  const {
    additionalProperties: _additional,
    unevaluatedProperties: _unevaluated,
    'x-unevaluatedProperties-message': _unevaluatedMessage,
    'x-additionalProperties-message': additionalMessage,
    ...unwrapped
  } = withoutShadowedUnevaluated(schema)
  const written = schema.allOf?.find(isDefaultOnlyMember)?.default ?? schema.default
  const read = written === undefined ? undefined : coerceDefault(schema, written, definitions)
  const allOf = unwrapped.allOf?.filter((member) => !isDefaultOnlyMember(member))
  const rest: JSONSchema = {
    ...Object.fromEntries(
      Object.entries(unwrapped).filter(([key]) => key !== 'allOf' && !NODE_WRAPPER_KEYS.has(key)),
    ),
    ...(allOf !== undefined && allOf.length > 0 && { allOf }),
  }
  const wrappers = Object.fromEntries(
    Object.entries(unwrapped).filter(([key]) => key !== 'default' && NODE_WRAPPER_KEYS.has(key)),
  )
  // A refused key reports `x-additionalProperties-message`, else, where the key check
  // reports its own issue, the node's `x-error-message`, as its other keywords fall back
  // (#309, #333).
  const keyMessage =
    additionalMessage ?? (shape === 'input' ? schema['x-error-message'] : undefined)
  // An `unevaluatedProperties` beside an `allOf` of one bare object evaluates exactly the
  // keys named here; the generators check it on the input before an object strips a key.
  const closed: JSONSchema = {
    allOf: [
      shape === 'input'
        ? { anyOf: [{ not: { type: 'object' } }, { type: 'object' }] }
        : { type: 'object' },
    ],
    ...(schema.properties !== undefined && {
      properties: unconstrained(Object.keys(schema.properties)),
    }),
    ...(schema.patternProperties !== undefined && {
      patternProperties: unconstrained(Object.keys(schema.patternProperties)),
    }),
    unevaluatedProperties: additionalProperties,
    ...(keyMessage !== undefined && { 'x-unevaluatedProperties-message': keyMessage }),
  }
  const { allOf: _objects, unevaluatedProperties: _held, ...named } = closed
  const held: JSONSchema =
    shape === 'plain'
      ? {
          anyOf: [
            { ...named, type: 'object', additionalProperties },
            ...OTHER_TYPES.map((type): JSONSchema => ({ type })),
          ],
        }
      : shape === 'input'
        ? closed
        : { anyOf: [{ not: { type: 'object' } }, closed] }
  return {
    ...wrappers,
    ...(read?.keep === true && isJSONValue(read.value) && { default: read.value }),
    ...(schema.type !== undefined && { type: schema.type }),
    ...(schema.nullable !== undefined && { nullable: schema.nullable }),
    allOf: [rest, held],
  }
}

/** The keys an untyped object check reads only on the node itself, never in its object. */
const UNTYPED_OBJECT_OUTER_KEYS: ReadonlySet<string> = new Set([
  ...NODE_WRAPPER_KEYS,
  'nullable',
  'x-error-message',
  // Left out of the check, as a bare member of them is (`isUntypedObjectCheck`).
  'additionalProperties',
  'unevaluatedProperties',
  'x-additionalProperties-message',
  'x-unevaluatedProperties-message',
])

/**
 * The object check of an `isUntypedObjectCheck` node: its key keywords on `type: 'object'`,
 * without what the node wraps itself in (a default, a fallback, a brand, code extensions,
 * metadata, its message), which the node keeps.
 */
export function untypedObjectSchema(schema: JSONSchema): JSONSchema {
  const keys = Object.fromEntries(
    Object.entries(schema).filter(([key]) => !UNTYPED_OBJECT_OUTER_KEYS.has(key)),
  )
  return { ...keys, type: 'object' }
}

/** The key keywords of an untyped object check that report a message of their own. */
const UNTYPED_MESSAGE_KEYWORDS = [
  'required',
  'minProperties',
  'maxProperties',
  'patternProperties',
  'propertyNames',
  'dependentRequired',
  'dependentSchemas',
] as const

/** A message, with an empty one read as none. */
function messageOf(text: string | undefined) {
  return text === '' ? undefined : text
}

/**
 * The checks of an `isUntypedObjectCheck` node, each with the message it reports: the object
 * is only tested, so a failure carries no issue of its own and the check's message is all a
 * user sees. With no per-keyword message the node is one check that reports `nodeMessage`
 * (its `x-error-message`). With one, each keyword is a check of its own, which holds exactly
 * when the keyword does, and reports `x-<keyword>-message`, else `nodeMessage` (#375). A
 * conditional is one check for its `then` and one for its `else`.
 */
export function untypedObjectChecks(
  schema: JSONSchema,
  nodeMessage: string | undefined = schema['x-error-message'],
): readonly { readonly schema: JSONSchema; readonly message: string | undefined }[] {
  const object = untypedObjectSchema(schema)
  const fallback = messageOf(nodeMessage)
  const ifMessage = messageOf(schema['x-if-message'])
  const thenMessage = messageOf(schema['x-then-message']) ?? ifMessage
  const elseMessage = messageOf(schema['x-else-message']) ?? ifMessage
  const hasOwnMessage =
    thenMessage !== undefined ||
    elseMessage !== undefined ||
    UNTYPED_MESSAGE_KEYWORDS.some(
      (keyword) =>
        schema[keyword] !== undefined && messageOf(schema[`x-${keyword}-message`]) !== undefined,
    )
  if (!hasOwnMessage) return [{ schema: object, message: fallback }]
  const { if: condition, then: thenSchema, else: elseSchema, ...withoutConditional } = object
  const keywordChecks = UNTYPED_MESSAGE_KEYWORDS.flatMap((keyword) =>
    object[keyword] === undefined
      ? []
      : [
          {
            schema: { type: 'object', [keyword]: object[keyword] } satisfies JSONSchema,
            message: messageOf(schema[`x-${keyword}-message`]) ?? fallback,
          },
        ],
  )
  const conditionalChecks =
    condition === undefined
      ? []
      : [
          ...(thenSchema === undefined
            ? []
            : [
                {
                  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
                  schema: { type: 'object', if: condition, then: thenSchema } satisfies JSONSchema,
                  message: thenMessage ?? fallback,
                },
              ]),
          ...(elseSchema === undefined
            ? []
            : [
                {
                  schema: { type: 'object', if: condition, else: elseSchema } satisfies JSONSchema,
                  message: elseMessage ?? fallback,
                },
              ]),
        ]
  // What no keyword above reads stays one check, under the node's message.
  const messageKeys = new Set<string>([
    'x-if-message',
    'x-then-message',
    'x-else-message',
    ...UNTYPED_MESSAGE_KEYWORDS.map((keyword) => `x-${keyword}-message`),
  ])
  const split = new Set<string>(UNTYPED_MESSAGE_KEYWORDS)
  const rest = Object.fromEntries(
    Object.entries(withoutConditional).filter(
      ([key]) => key !== 'type' && !split.has(key) && !messageKeys.has(key),
    ),
  )
  const restChecks =
    Object.keys(rest).length === 0
      ? []
      : [{ schema: { ...rest, type: 'object' } satisfies JSONSchema, message: fallback }]
  return [...keywordChecks, ...conditionalChecks, ...restChecks]
}

/** The keywords that read an object's keys, which apply beside a combinator as written. */
export const SIBLING_OBJECT_KEYS: ReadonlySet<string> = new Set([
  'properties',
  'patternProperties',
  'required',
  'minProperties',
  'maxProperties',
  'propertyNames',
  'dependentRequired',
  'dependentSchemas',
])

/** Whether `key` is a sibling object keyword or the message one of them reports. */
function isSiblingObjectKey(key: string) {
  const keyword = /^x-(.+)-message$/u.exec(key)?.[1]
  return SIBLING_OBJECT_KEYS.has(keyword ?? key)
}

/**
 * A node with `allOf` / `anyOf` / `oneOf` and object keywords beside it (`properties`,
 * `required`, `patternProperties`, ...), as an `allOf` of the combinator and a member that
 * holds those keywords, as JSON Schema reads them: the generators emit a combinator from its
 * members only, so the keys the node names went unchecked (#179). The member applies when the
 * value is an object; the node's `type` and `nullable` stay on the node, and its default,
 * fallbacks, brand, code extensions and metadata wrap the whole `allOf`, its default read
 * against the node as written. An `unevaluatedProperties` that holds something stays with the
 * combinator, with the node's `patternProperties` (which the generators read beside it) and
 * its own `properties` named with no constraint of their own, so the keys they evaluate
 * still count (#321); a node whose other object keywords only name keys is left as it is.
 * `undefined` when the node has no such pair.
 *
 * With `narrowToObjects`, a node whose combinators take only objects gets an object member
 * with no alternatives for other values, which refuse them anyway; TypeBox asks for it, as
 * those alternatives widen its static type (#321). Beside members that take other values the
 * alternatives stay, and so does that wider static type (#388).
 */
export function objectBesideCombinator(
  schema: JSONSchema,
  definitions?: SchemaDefinitions,
  narrowToObjects = false,
): JSONSchema | undefined {
  if (schema.allOf === undefined && schema.anyOf === undefined && schema.oneOf === undefined) {
    return undefined
  }
  // `unevaluatedProperties: true` (or `{}`) holds nothing, so the keywords beside it still
  // apply (#285).
  const restricts = hasRestrictiveUnevaluated(schema)
  const entries = Object.entries(schema)
  if (!entries.some(([key]) => SIBLING_OBJECT_KEYS.has(key))) return undefined
  // A key a `dependentSchemas` member evaluates cannot be named on the combinator, which
  // reads the member's own keys only when it applies.
  if (restricts && schema.dependentSchemas !== undefined) return undefined
  // TypeBox reads `unevaluatedProperties` beside an `allOf` against the intersection's
  // members, so the names join it as an object member, which only a combinator that takes
  // objects alone allows; otherwise the split would refuse the keys the node names. Beside an
  // `anyOf` / `oneOf` it refines the union with the names itself (#381, #388).
  if (
    restricts &&
    narrowToObjects &&
    schema.allOf !== undefined &&
    !combinatorTakesObjectsOnly(schema, definitions)
  ) {
    return undefined
  }
  // Beside `unevaluatedProperties` the generators read `patternProperties`, and the message
  // it reports, with it, as one.
  const movesOut = (key: string) =>
    isSiblingObjectKey(key) &&
    !(restricts && (key === 'patternProperties' || key === 'x-patternProperties-message'))
  // With only the names left to check, the split would give back the same node.
  if (restricts && entries.every(([key, value]) => !movesOut(key) || isNamingOnly(key, value))) {
    return undefined
  }
  const objectKeys = Object.fromEntries(entries.filter(([key]) => movesOut(key)))
  const written = schema.allOf?.find(isDefaultOnlyMember)?.default ?? schema.default
  const read = written === undefined ? undefined : coerceDefault(schema, written, definitions)
  const allOf = schema.allOf?.filter((member) => !isDefaultOnlyMember(member))
  const combinator = Object.fromEntries(
    entries.flatMap(([key, value]): readonly (readonly [string, unknown])[] => {
      if (movesOut(key) || NODE_WRAPPER_KEYS.has(key)) return []
      if (key === 'type' || key === 'nullable') return []
      // A member that only carries the node's default is read above, onto the node.
      if (key === 'allOf') return allOf === undefined || allOf.length === 0 ? [] : [[key, allOf]]
      return [[key, value]]
    }),
  )
  const named = restricts
    ? {
        ...combinator,
        ...(schema.properties !== undefined && {
          properties: unconstrained(Object.keys(schema.properties)),
        }),
      }
    : combinator
  const wrappers = Object.fromEntries(
    entries.filter(([key]) => key !== 'default' && NODE_WRAPPER_KEYS.has(key)),
  )
  const valueTypes = normalizeTypes(schema.type).filter((type) => type !== 'null')
  const isObject =
    (valueTypes.length === 1 && valueTypes[0] === 'object') ||
    (narrowToObjects && combinatorTakesObjectsOnly(schema, definitions))
  // Open, so the keys a combinator member reads are still there when it is checked (Effect
  // decodes the member first). A value that is not an object is spelled by its types, which
  // every target emits (TypeBox has no `not`).
  // An empty `properties` says no more, and TypeBox drops every key of an object with one.
  const isEmpty = schema.properties !== undefined && Object.keys(schema.properties).length === 0
  const { properties: _none, ...withoutProperties } = objectKeys
  const objectMember: JSONSchema = {
    ...(isEmpty ? withoutProperties : objectKeys),
    type: 'object',
    additionalProperties: true,
  }
  const nonObjects: readonly JSONSchema[] = [
    { type: 'string' },
    { type: 'number' },
    { type: 'boolean' },
    { type: 'null' },
    { type: 'array' },
    // A 64-bit or bigint integer a combinator member reads into a bigint.
    { type: 'integer', format: 'bigint' },
  ]
  const merged = isObject ? mergingMembers(objectMember, named, definitions) : undefined
  return {
    ...wrappers,
    ...(read?.keep === true && isJSONValue(read.value) && { default: read.value }),
    ...(schema.type !== undefined && { type: schema.type }),
    ...(schema.nullable !== undefined && { nullable: schema.nullable }),
    allOf: merged ?? [isObject ? objectMember : { anyOf: [...nonObjects, objectMember] }, named],
  }
}

/**
 * The members of a split where a value is transformed and the outputs still merge: the object
 * and every schema of the combinator give back the keys they declare and no other, and no key
 * two of them declare is transformed. An `int64` beside an `allOf` then stays in the output,
 * which {@link checkOnlySplit} leaves out. `undefined` for any other split.
 */
function mergingMembers(
  objectMember: JSONSchema,
  combinator: JSONSchema,
  definitions: SchemaDefinitions | undefined,
): readonly JSONSchema[] | undefined {
  const { additionalProperties: _open, ...own } = objectMember
  const beside = declaredBy(combinator, definitions, new Set())
  const declared = declaredBy(own, definitions, new Set())
  if (beside === undefined || declared === undefined) return undefined
  if (![...declared, ...beside].some(([, held]) => transformsValues(held, definitions))) {
    return undefined
  }
  const isMerging = declared.every(([name, held]) =>
    beside.every(
      ([other, schema]) =>
        other !== name ||
        (!transformsValues(held, definitions) && !transformsValues(schema, definitions)),
    ),
  )
  if (!isMerging) return undefined
  const isListOnly = Object.keys(combinator).every((key) => key === 'allOf')
  return [own, ...(isListOnly ? (combinator.allOf ?? []) : [combinator])]
}

/**
 * The union among `members` with every other member put in each of its own, where it declares a
 * key the others do not: `allOf: [a, { anyOf: [b, c] }]` takes what `anyOf: [{ allOf: [a, b] },
 * { allOf: [a, c] }]` takes. Effect merges structs by their fields, and checked a union on the
 * merged value, which has no key of the union. `undefined` for any other members.
 */
export function distributedUnion(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
): JSONSchema | undefined {
  const at = members.findIndex((member) => {
    const keywords = decidingKeywords(member)
    return keywords.length === 1 && (keywords[0] === 'anyOf' || keywords[0] === 'oneOf')
  })
  const union = members[at]
  if (union === undefined || members.length < 2) return undefined
  const others = members.filter((_, index) => index !== at)
  const declared = others.map((member) => declaredBy(member, definitions, new Set()))
  const own = declaredBy(union, definitions, new Set())
  if (own === undefined || !declared.every((entries) => entries !== undefined)) return undefined
  const names = new Set(declared.flat().map(([name]) => name))
  if (own.every(([name]) => names.has(name))) return undefined
  const { anyOf, oneOf, ...beside } = union
  const each = (list: readonly JSONSchema[]) =>
    list.map((member) => ({ allOf: [...others, member] }))
  return {
    ...beside,
    ...(anyOf !== undefined && { anyOf: each(anyOf) }),
    ...(oneOf !== undefined && { oneOf: each(oneOf) }),
  }
}

/** The keywords of an object that gives back the keys it declares and no other. */
const DECLARING_KEYS: ReadonlySet<string> = new Set(['type', 'properties', 'required'])

/** The combinators, and the `not` beside one, which is checked on the value that was sent. */
const COMBINING_KEYS: ReadonlySet<string> = new Set(['allOf', 'anyOf', 'oneOf', 'not'])

/**
 * Each key `schema` declares with its schema, or `undefined` when it may give back a key it does
 * not declare, a value that is not an object, or one replaced as a whole.
 */
export function declaredBy(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
): readonly (readonly [string, JSONSchema])[] | undefined {
  const keywords = decidingKeywords(schema)
  if (Object.keys(schema).some((key) => key.startsWith('x-') && !key.endsWith('-message'))) {
    return undefined
  }
  if (schema.default !== undefined || schema.nullable === true) return undefined
  if (schema.$ref !== undefined) {
    const target = reading.has(schema.$ref) ? undefined : definitionOf(schema.$ref, definitions)
    if (target === undefined || keywords.length > 1) return undefined
    return declaredBy(target, definitions, new Set([...reading, schema.$ref]))
  }
  if (schema.properties !== undefined) {
    if (schema.type !== 'object' || !keywords.every((key) => DECLARING_KEYS.has(key))) {
      return undefined
    }
    // A key that is only required is given back as it was sent.
    return [
      ...Object.entries(schema.properties),
      ...(schema.required ?? []).map((name): readonly [string, JSONSchema] => [name, {}]),
    ]
  }
  const isCombinator = keywords.every((key) => COMBINING_KEYS.has(key))
  const members = [...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])]
  if (!isCombinator || members.length === 0) return undefined
  const read = members.map((member) => declaredBy(member, definitions, reading))
  return read.every((entries) => entries !== undefined) ? read.flat() : undefined
}

/**
 * A node of `type: 'object'` (or that and `null`) beside a combinator that lets a value of
 * another type through, with an empty `properties`, so that {@link objectBesideCombinator}
 * splits it: the generators emit the combinator from its members only, and one that is only
 * `required` takes `'x'` (#738). Any other node is returned as it is. A `$ref` that names no
 * definition is taken to hold objects.
 */
export function withHeldObjectType(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
): JSONSchema {
  if (schema.properties !== undefined) return schema
  const types = normalizeTypes(schema.type)
  if (!types.includes('object') || types.some((type) => type !== 'object' && type !== 'null')) {
    return schema
  }
  const taken = schema.nullable === true ? [...types, 'null'] : types
  const isHeld = (member: JSONSchema) =>
    (member.$ref !== undefined && definitionOf(member.$ref, definitions) === undefined) ||
    // `properties` with no `type` is read as an object.
    (member.type === undefined && member.properties !== undefined) ||
    isWithinTypes(member, taken, definitions)
  const { allOf, anyOf, oneOf } = schema
  if (allOf === undefined && anyOf === undefined && oneOf === undefined) return schema
  if (
    allOf?.some(isHeld) === true ||
    anyOf?.every(isHeld) === true ||
    oneOf?.every(isHeld) === true
  ) {
    return schema
  }
  return { ...schema, properties: {} }
}

/**
 * Whether the combinator of an {@link objectBesideCombinator} split keeps an
 * `unevaluatedProperties` that refuses something (#321, #381).
 */
export function keepsUnevaluated(split: JSONSchema) {
  return hasRestrictiveUnevaluated(split.allOf?.[1] ?? {})
}

/** Whether `schema` has an `unevaluatedProperties` that refuses something. */
export function hasRestrictiveUnevaluated(schema: JSONSchema) {
  return (
    schema.unevaluatedProperties !== undefined && !isUnrestrictive(schema.unevaluatedProperties)
  )
}

/**
 * The combinator of a split that {@link keepsUnevaluated}, with the object member's keywords
 * joined to its `allOf`, for a target that outputs only what the combinator decodes (Effect):
 * the keys the node names then stay in the output and its type, last so their schemas come
 * after a member's. `undefined` when the combinator has no `allOf` or also takes values that
 * are not objects, which the joined member would refuse.
 */
export function combinatorWithObjectKeys(split: JSONSchema, definitions?: SchemaDefinitions) {
  const [objectMember, combinator] = split.allOf ?? []
  if (objectMember === undefined || combinator?.allOf === undefined) return undefined
  if (!combinatorTakesObjectsOnly(combinator, definitions)) return undefined
  // A key a member also declares keeps the member's field: a merge keeps one field per key,
  // and the input check already holds the key to the node's schema.
  const declared = evaluatedProperties({ allOf: combinator.allOf }, definitions)
  if (declared === undefined) return undefined
  // Open as a member, it would evaluate every key and leave `unevaluatedProperties` nothing.
  const {
    additionalProperties: _open,
    properties,
    required,
    ...keys
  } = objectMember.anyOf?.at(-1) ?? objectMember
  const isOwn = (name: string) => !declared.names.includes(name)
  const own = Object.entries(properties ?? {}).filter(([name]) => isOwn(name))
  const ownRequired = required?.filter(isOwn)
  const joined: JSONSchema = {
    ...keys,
    ...(own.length > 0 && { properties: Object.fromEntries(own) }),
    ...(ownRequired !== undefined && ownRequired.length > 0 && { required: ownRequired }),
  }
  return { ...combinator, allOf: [...combinator.allOf, joined] }
}

/** Whether `schema` is `type: 'object'` and not nullable. */
export function isObjectType(schema: JSONSchema) {
  const types = normalizeTypes(schema.type)
  return types.length === 1 && types[0] === 'object' && schema.nullable !== true
}

/**
 * Whether `member` holds only objects: `type: 'object'`, not nullable, or a `$ref` to one
 * with no `nullable` or other `type` of its own beside it.
 */
function isObjectOnly(member: JSONSchema, definitions: SchemaDefinitions | undefined) {
  if (member.$ref === undefined) return isObjectType(member)
  if (member.nullable === true) return false
  if (member.type !== undefined && !isObjectType(member)) return false
  return isObjectType(definitionOf(member.$ref, definitions) ?? {})
}

/**
 * Whether the combinators of `schema` refuse every value that is not an object: an `allOf`
 * member does, or every `anyOf` / `oneOf` member does.
 */
export function combinatorTakesObjectsOnly(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
) {
  const isObject = (member: JSONSchema) => isObjectOnly(member, definitions)
  const every = (members: readonly JSONSchema[] | undefined) =>
    members !== undefined && members.length > 0 && members.every(isObject)
  return schema.allOf?.some(isObject) === true || every(schema.anyOf) || every(schema.oneOf)
}

/** Whether the object keyword `key` only names keys: `properties` whose schemas hold nothing. */
function isNamingOnly(key: string, value: unknown) {
  return (
    key === 'properties' &&
    Object.values(isRecord(value) ? value : {}).every(
      (member) => member === true || (isRecord(member) && Object.keys(member).length === 0),
    )
  )
}

/** Keywords whose value is one schema or a list of them. */
const SCHEMA_KEYWORDS: ReadonlySet<string> = new Set([
  'items',
  'prefixItems',
  'additionalItems',
  'unevaluatedItems',
  'contains',
  'additionalProperties',
  'unevaluatedProperties',
  'propertyNames',
  'allOf',
  'anyOf',
  'oneOf',
  'not',
  'if',
  'then',
  'else',
])

/** Keywords whose value maps names to schemas. */
const SCHEMA_MAP_KEYWORDS: ReadonlySet<string> = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
])

/** Wrappers that replace a value: a fallback on failure, or a value before parsing. */
const REPLACING_KEYS = ['x-catch', 'x-prefault', 'x-fallback'] as const

/** A schema node as the walk below reads it: any keyword, of any value. */
type SchemaNode = { readonly [key: string]: unknown }

/**
 * Whether `schema`, or a schema it holds, meets `test`. Only schema keywords are followed, so a
 * property named `default` is no keyword; a `$ref` is read as its target, once per walk.
 */
export function hasNode(
  schema: unknown,
  test: (node: SchemaNode) => boolean,
  definitions: SchemaDefinitions | undefined,
  visited = new Set<string>(),
): boolean {
  const isFound = (item: unknown) => hasNode(item, test, definitions, visited)
  if (Array.isArray(schema)) return schema.some(isFound)
  if (typeof schema !== 'object' || schema === null) return false
  const node: SchemaNode = Object.fromEntries(Object.entries(schema))
  if (test(node)) return true
  // A target already walked is false: a node that meets the test would have returned true then.
  if (typeof node.$ref === 'string' && !visited.has(node.$ref)) {
    visited.add(node.$ref)
    if (isFound(definitionOf(node.$ref, definitions))) return true
  }
  return Object.entries(node).some(([key, value]) => {
    if (SCHEMA_KEYWORDS.has(key)) return isFound(value)
    if (SCHEMA_MAP_KEYWORDS.has(key) && typeof value === 'object' && value !== null) {
      return Object.values(Object.fromEntries(Object.entries(value))).some(isFound)
    }
    return false
  })
}

/** Whether a generator transforms the value of `node`, whatever the schemas in it do. */
function isTransforming(node: SchemaNode) {
  return (
    node.default !== undefined ||
    node.format === 'int64' ||
    node.format === 'uint64' ||
    node.format === 'bigint' ||
    REPLACING_KEYS.some((key) => node[key] !== undefined) ||
    // A coerced node (`z.coerce.*`, a coerced date) outputs a value other than its input.
    node['x-coerce'] === true ||
    ALL_CODE_EXTENSION_KEYS.some((key) => node[key] !== undefined)
  )
}

/**
 * Whether a generator transforms the values `schema` reads, not only checks them: a
 * `default` it fills, a 64-bit or bigint integer it reads into a bigint, a fallback or a
 * code extension that replaces or maps the value.
 */
export function transformsValues(schema: unknown, definitions?: SchemaDefinitions) {
  return hasNode(schema, isTransforming, definitions)
}

/** Whether `schema`, or a schema it holds, has a `not` beside a combinator. */
export function hasNotBesideCombinator(schema: JSONSchema, definitions?: SchemaDefinitions) {
  return hasNode(
    schema,
    ({ not, allOf, anyOf, oneOf }) => not !== undefined && (allOf ?? anyOf ?? oneOf) !== undefined,
    definitions,
  )
}

/**
 * Whether a value of `schema` is read as it was sent, so that a check after the schema sees what
 * one ahead of it would: nothing in it transforms the value, and every object in it says what
 * becomes of the keys it does not declare. Zod, Valibot and Effect leave them out of what an
 * object with no `additionalProperties` reads.
 */
export function isReadAsSent(
  schema: JSONSchema | readonly JSONSchema[],
  definitions?: SchemaDefinitions,
) {
  return !hasNode(
    schema,
    (node) =>
      isTransforming(node) ||
      (node.additionalProperties === undefined &&
        (node.properties !== undefined || [node.type].flat().includes('object'))),
    definitions,
  )
}

/**
 * The parts of an `objectBesideCombinator` split where either side transforms values: there
 * the object member's and the combinator's outputs cannot be merged (Zod's intersection
 * throws, Valibot's refuses), so the member is only checked on the input and the value is
 * parsed by the combinator alone (#261). Its sibling keys and their defaults are then not
 * in the output. `undefined` when the two merge safely.
 */
export function checkOnlySplit(split: JSONSchema, definitions?: SchemaDefinitions) {
  const { allOf: members = [], ...outer } = split
  const [objectMember, combinator] = members
  if (objectMember === undefined || combinator === undefined) return undefined
  // Either side transforming makes the two outputs differ. The member is read without the
  // non-object alternatives it is wrapped in, whose synthetic bigint is no transform here.
  const ownMember = objectMember.anyOf?.at(-1) ?? objectMember
  // Only an open object gives back keys as they were sent; see `mergingMembers`.
  if (ownMember.additionalProperties !== true) return undefined
  if (!transformsValues(combinator, definitions) && !transformsValues(ownMember, definitions)) {
    return undefined
  }
  return { outer, objectMember, combinator }
}
