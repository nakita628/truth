import { isPlainObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes, ownValue } from '../utils/index.js'
import { definitionOf } from './default.js'
import { isRefusedValue } from './refused-value.js'
import { TYPED_KEYWORDS } from './untyped.js'
import { isJsonEqual } from './value.js'

/**
 * What a keyword's value has to be. A document read from the wild carries values of the
 * wrong type (`minimum: "'created_at' - 21 days"`, a Discriminator Object without
 * `propertyName`, `required: true` on a property): a generator that reads one either
 * throws (`schema.enum.filter is not a function`) or writes it into the source, where it
 * does not type-check (`.max(ten)`). Such a keyword states nothing a schema can check, so
 * it is left out, as a key the generators do not know is.
 */
type Shape =
  | 'string'
  | 'boolean'
  | 'number'
  | 'count'
  | 'positive'
  | 'numberOrBoolean'
  | 'type'
  | 'stringList'
  | 'array'
  | 'object'
  | 'schema'
  | 'schemaOrList'
  | 'schemaList'
  | 'positions'
  | 'schemaMap'
  | 'dependentRequired'
  | 'dependencies'
  | 'discriminator'
  | 'examples'
  | 'normalizationForm'
  | 'uuidVersion'

const SHAPES = {
  $schema: 'string',
  $id: 'string',
  $ref: 'string',
  $comment: 'string',
  $anchor: 'string',
  $dynamicAnchor: 'string',
  $dynamicRef: 'string',
  $vocabulary: 'object',
  $defs: 'schemaMap',
  definitions: 'schemaMap',
  title: 'string',
  description: 'string',
  examples: 'examples',
  deprecated: 'boolean',
  readOnly: 'boolean',
  writeOnly: 'boolean',
  type: 'type',
  format: 'string',
  enum: 'array',
  minLength: 'count',
  maxLength: 'count',
  pattern: 'string',
  contentMediaType: 'string',
  contentEncoding: 'string',
  contentSchema: 'schema',
  minimum: 'number',
  maximum: 'number',
  exclusiveMinimum: 'numberOrBoolean',
  exclusiveMaximum: 'numberOrBoolean',
  multipleOf: 'positive',
  properties: 'schemaMap',
  required: 'stringList',
  additionalProperties: 'schema',
  patternProperties: 'schemaMap',
  propertyNames: 'schema',
  minProperties: 'count',
  maxProperties: 'count',
  dependentRequired: 'dependentRequired',
  dependentSchemas: 'schemaMap',
  dependencies: 'dependencies',
  unevaluatedProperties: 'schema',
  items: 'schemaOrList',
  additionalItems: 'schema',
  prefixItems: 'positions',
  contains: 'schema',
  minItems: 'count',
  maxItems: 'count',
  uniqueItems: 'boolean',
  minContains: 'count',
  maxContains: 'count',
  unevaluatedItems: 'schema',
  allOf: 'schemaList',
  anyOf: 'schemaList',
  oneOf: 'schemaList',
  not: 'schema',
  if: 'schema',
  // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
  then: 'schema',
  else: 'schema',
  nullable: 'boolean',
  discriminator: 'discriminator',
  xml: 'object',
  externalDocs: 'object',
  'x-normalize': 'normalizationForm',
  'x-uuidVersion': 'uuidVersion',
} as const satisfies { readonly [keyword: string]: Shape }

/** The forms `String.prototype.normalize` takes; it throws for any other (#750). */
const NORMALIZATION_FORMS: ReadonlySet<unknown> = new Set(['NFC', 'NFD', 'NFKC', 'NFKD'])

/** The versions RFC 9562 defines; Zod and ArkType throw for any other (#827). */
const UUID_VERSIONS: ReadonlySet<unknown> = new Set([
  'v1',
  'v2',
  'v3',
  'v4',
  'v5',
  'v6',
  'v7',
  'v8',
])

/** A schema position holds an object or a boolean schema. */
function isSchemaValue(value: unknown) {
  return typeof value === 'boolean' || isPlainObject(value)
}

function sanitizeNode(node: unknown, hasUnions: boolean) {
  return isPlainObject(node) ? sanitizeObject(node, hasUnions) : node
}

function stringMap(value: unknown) {
  if (!isPlainObject(value)) return undefined
  return Object.fromEntries(
    Object.entries(value).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])),
  )
}

/**
 * `value` as `shape` has it: the value itself, a cleaned copy, or `undefined` when nothing
 * of it has the shape.
 */
function conform(shape: Shape, value: unknown, hasUnions: boolean): unknown {
  switch (shape) {
    case 'string':
      return typeof value === 'string' ? value : undefined
    case 'normalizationForm':
      return NORMALIZATION_FORMS.has(value) ? value : undefined
    case 'uuidVersion':
      return UUID_VERSIONS.has(value) ? value : undefined
    case 'boolean':
      return typeof value === 'boolean' ? value : undefined
    case 'number':
      return typeof value === 'number' && Number.isFinite(value) ? value : undefined
    case 'count':
      return Number.isInteger(value) && Number(value) >= 0 ? value : undefined
    case 'positive':
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined
    case 'numberOrBoolean':
      return typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))
        ? value
        : undefined
    case 'type': {
      if (typeof value === 'string') return value
      if (!Array.isArray(value)) return undefined
      const types = value.filter((member) => typeof member === 'string')
      return types.length > 0 ? types : undefined
    }
    case 'stringList':
      // A YAML member read as a literal (`- null`, `- true`) is still a name.
      return Array.isArray(value)
        ? value.flatMap((v) =>
            typeof v === 'string' ? [v] : isPlainObject(v) || Array.isArray(v) ? [] : [String(v)],
          )
        : undefined
    case 'array':
      return Array.isArray(value) ? value : undefined
    case 'object':
      return isPlainObject(value) ? value : undefined
    case 'schema':
      return isSchemaValue(value) ? sanitizeNode(value, hasUnions) : undefined
    case 'schemaOrList':
      return Array.isArray(value)
        ? conform('positions', value, hasUnions)
        : conform('schema', value, hasUnions)
    case 'positions':
      // A member that is not a schema says nothing about its position: any value. It is
      // kept, so the positions after it stay where they are.
      return Array.isArray(value)
        ? value.map((member) => (isSchemaValue(member) ? sanitizeNode(member, hasUnions) : {}))
        : undefined
    case 'schemaList':
      return Array.isArray(value)
        ? value.filter(isSchemaValue).map((member) => sanitizeNode(member, hasUnions))
        : undefined
    case 'schemaMap':
      // A member that is not a schema says nothing about its value: any value.
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).map(([k, v]) => [
              k,
              isSchemaValue(v) ? sanitizeNode(v, hasUnions) : {},
            ]),
          )
        : undefined
    case 'dependentRequired':
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).flatMap(([k, v]) => {
              const names = conform('stringList', v, hasUnions)
              return names === undefined ? [] : [[k, names]]
            }),
          )
        : undefined
    case 'dependencies':
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).flatMap(([k, v]) => {
              const conformed = Array.isArray(v)
                ? conform('stringList', v, hasUnions)
                : conform('schema', v, hasUnions)
              return conformed === undefined ? [] : [[k, conformed]]
            }),
          )
        : undefined
    case 'discriminator': {
      // A Discriminator Object names the property it reads; without one it selects nothing.
      if (!isPlainObject(value) || typeof value.propertyName !== 'string') return undefined
      const { mapping, defaultMapping, ...rest } = value
      const strings = stringMap(mapping)
      return {
        ...rest,
        ...(strings !== undefined && { mapping: strings }),
        ...(typeof defaultMapping === 'string' && { defaultMapping }),
      }
    }
    case 'examples': {
      if (Array.isArray(value)) return value
      // The 3.0 shape, a map of Example Objects: the values they carry.
      if (!isPlainObject(value)) return undefined
      const values = Object.values(value).flatMap((example) =>
        isPlainObject(example) && example.value !== undefined ? [example.value] : [],
      )
      return values.length > 0 ? values : undefined
    }
    default:
      return undefined
  }
}

function sanitizeObject(schema: { readonly [k: string]: unknown }, hasUnions: boolean) {
  const out: { [k: string]: unknown } = {}
  for (const [key, value] of Object.entries(schema)) {
    // An empty message (an `x-*-message` extension, `x-error-message` included) is no
    // message: the keyword falls back to `x-error-message`, then to the validator's own text,
    // in every target (#358).
    if (value === '' && key.startsWith('x-') && key.endsWith('-message')) continue
    const shape = ownValue(SHAPES, key)
    if (shape === undefined) {
      out[key] = value
      continue
    }
    const conformed = conform(shape, value, hasUnions)
    if (conformed !== undefined) out[key] = conformed
  }
  return withAllOfSiblings(
    withConditionalMember(
      withRefSiblings(
        hasUnions ? withTypeMembers(withTakenValues(withPrefixItems(out))) : withPrefixItems(out),
      ),
    ),
  )
}

/**
 * A node with a `const` or an `enum`, without the values that the keywords beside it refuse:
 * every generator read the list alone, so `{ required: ['id'], enum: [{}, { id: 1 }] }` took
 * `{}` (#733). A `const` beside an `enum` holds only where the list has it, as the generators
 * read the `const` alone (#865). A node left with no value takes none.
 */
function withTakenValues(schema: { [k: string]: unknown }): { [k: string]: unknown } {
  const { const: value, enum: list, ...rest } = schema
  const written: readonly unknown[] = Array.isArray(list) ? list : []
  const isTaken = (item: unknown) => !isRefusedValue(rest, item, false)
  const taken = written.filter(isTaken)
  const hasNone = written.length > 0 && taken.length === 0
  // A `const` that the `enum` beside it does not list takes no value (#865).
  const isUnlisted = Array.isArray(list) && !written.some((member) => isJsonEqual(member, value))
  if (hasNone || (value !== undefined && (!isTaken(value) || isUnlisted))) {
    const kept = ['title', 'description', 'x-error-message'].filter((key) => key in schema)
    return { ...Object.fromEntries(kept.map((key) => [key, schema[key]])), not: {} }
  }
  return taken.length === written.length ? schema : { ...schema, enum: taken }
}

/** The keywords that apply to a value of some types only, with those types. */
const TYPES_OF_KEYWORD: ReadonlyMap<string, readonly string[]> = new Map(
  Object.entries({
    string: [
      'minLength',
      'maxLength',
      'pattern',
      'contentMediaType',
      'contentEncoding',
      'contentSchema',
      'x-emailPattern',
      'x-emailRegex',
      'x-endsWith',
      'x-hashAlg',
      'x-hashEnc',
      'x-includes',
      'x-isoLocal',
      'x-isoOffset',
      'x-isoPrecision',
      'x-jwtAlg',
      'x-lowercase',
      'x-macDelimiter',
      'x-normalize',
      'x-startsWith',
      'x-stringbool',
      'x-toLowerCase',
      'x-toUpperCase',
      'x-trim',
      'x-uppercase',
      'x-urlHostname',
      'x-urlNormalize',
      'x-urlProtocol',
      'x-uuidVersion',
    ],
    'number,integer': ['minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf'],
    'string,number,integer': ['format'],
    'string,number,integer,boolean': ['x-coerce'],
    object: [
      'properties',
      'required',
      'additionalProperties',
      'patternProperties',
      'propertyNames',
      'minProperties',
      'maxProperties',
      'dependentRequired',
      'dependentSchemas',
      'dependencies',
      'unevaluatedProperties',
    ],
    array: [
      'items',
      'prefixItems',
      'contains',
      'minItems',
      'maxItems',
      'uniqueItems',
      'minContains',
      'maxContains',
      'unevaluatedItems',
    ],
  }).flatMap(([types, keywords]) =>
    keywords.map((keyword) => [keyword, types.split(',')] as const),
  ),
)

/**
 * A list of types read as the `anyOf` of one member for each: `{ type: ['array', 'string'],
 * items, minLength }` is `{ anyOf: [{ type: 'array', items }, { type: 'string', minLength }] }`.
 * A keyword goes to the types it applies to (Core 2020-12 §7.6.1), an `x-error-message` to
 * every member, and what describes or wraps the node stays.
 *
 * With a `const` or an `enum` the values say the type. A list with no keyword of its types
 * beside a `$ref`, or a union whose branches say their type, repeats what that says, and is
 * left as it is written. So is an object beside a combinator, which has a reading of its own
 * (`objectBesideCombinator`).
 */
export function typeListUnion(schema: { readonly [k: string]: unknown }) {
  const list = isStringList(schema.type) ? schema.type : []
  const types = [...new Set([...list, ...(schema.nullable === true ? ['null'] : [])])].filter(
    (type) => type !== 'integer' || !list.includes('number'),
  )
  if (types.filter((type) => type !== 'null').length < 2) return undefined
  if (schema.const !== undefined || schema.enum !== undefined) return undefined
  // What a schema beside the list evaluates is no longer seen from a member, so an
  // `unevaluatedItems` or `unevaluatedProperties` stays on the node there, as it does beside
  // an `allOf` (`siblingMembers`).
  const { $ref, if: condition, then: consequent, else: alternative } = schema
  const isEvaluatedBeside =
    $ref !== undefined ||
    [condition, consequent, alternative].some((branch) => branch !== undefined) ||
    applicatorMembers(schema).some((member) => evaluatesItems(member))
  const typesOf = (key: string) =>
    isEvaluatedBeside && key.startsWith('unevaluated')
      ? undefined
      : TYPES_OF_KEYWORD.get(/^x-(.+)-message$/u.exec(key)?.[1] ?? key)
  const entries = Object.entries(schema)
  const isHeld = ['$ref', 'allOf', 'anyOf', 'oneOf'].some((key) => schema[key] !== undefined)
  const applied = entries.flatMap(([key]) => typesOf(key) ?? [])
  if (isHeld && applied.includes('object')) return undefined
  if (isHeld && applied.length === 0) {
    const branches: readonly unknown[] = applicatorMembers({ ...schema, allOf: undefined })
    const isRepeated = branches.some(
      (branch) =>
        isPlainObject(branch) && ['$ref', 'type', 'const', 'enum'].some((key) => key in branch),
    )
    if ($ref !== undefined || isRepeated || types.includes('object')) return undefined
  }
  const anyOf = types.map((type) =>
    Object.fromEntries([
      ['type', type],
      ...entries.filter(
        ([key]) => key === 'x-error-message' || typesOf(key)?.includes(type) === true,
      ),
    ]),
  )
  const rest = Object.fromEntries(
    entries.filter(([key]) => key !== 'type' && key !== 'nullable' && typesOf(key) === undefined),
  )
  if (!isHeld) return { ...rest, anyOf }
  const allOf: readonly unknown[] = Array.isArray(schema.allOf) ? schema.allOf : []
  return { ...rest, allOf: [{ anyOf }, ...allOf] }
}

/**
 * A node with `array` or `object` in a list of types, as {@link typeListUnion} reads it. A
 * generator writes one type for a node, so it took the string of `['array', 'string']` only and
 * refused every array (#760). A list of primitives is read by the generators themselves.
 */
function withTypeMembers(schema: { [k: string]: unknown }) {
  const list: readonly unknown[] = Array.isArray(schema.type) ? schema.type : []
  if (!list.includes('array') && !list.includes('object')) return schema
  return typeListUnion(schema) ?? schema
}

function isStringList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

/** Whether `key` is a keyword of a conditional or the message one of them reports. */
function isConditionalKey(key: string) {
  return /^(?:if|then|else|x-(?:if|then|else)-message)$/u.test(key)
}

/**
 * An `if` / `then` / `else` beside an `allOf`, `anyOf` or `oneOf`, read as one more `allOf`
 * member. The combinator branches of the generators read their members only, so the
 * conditional was dropped: `{ oneOf: [{ type: 'object' }], if: { required: ['a'] }, then:
 * { required: ['b'] } }` took `{ a: 1 }` (#377). As a member of its own it is read as a
 * conditional on a node with no `type` is, and tests `if` against the parsed value, as a typed
 * node does. Its `x-then-message` and the like go with it, and so does the node's
 * `x-error-message`, so it reports what it reported on the node. A node that also closes its
 * keys with `unevaluatedProperties` is left as it is: which keys a branch evaluates is read
 * from the node itself.
 */
function withConditionalMember(schema: { [k: string]: unknown }) {
  const keys = Object.keys(schema)
  const hasBranch = keys.includes('then') || keys.includes('else')
  const hasCombinator = keys.some((key) => key === 'allOf' || key === 'anyOf' || key === 'oneOf')
  if (!keys.includes('if') || !hasBranch || !hasCombinator) return schema
  if (schema.unevaluatedProperties !== undefined) return schema
  const pick = (isPicked: (key: string) => boolean) =>
    Object.fromEntries(keys.filter(isPicked).map((key) => [key, schema[key]]))
  const written: unknown = schema.allOf
  const members: readonly unknown[] = Array.isArray(written) ? written : []
  const conditional = pick((key) => isConditionalKey(key) || key === 'x-error-message')
  return { ...pick((key) => !isConditionalKey(key)), allOf: [...members, conditional] }
}

/** The keywords that hold a value of one type, which go with a `type` written beside an `allOf`. */
const TYPE_KEYWORDS: ReadonlySet<string> = new Set([
  'type',
  'format',
  'minLength',
  'maxLength',
  'pattern',
  'contentMediaType',
  'contentEncoding',
  'contentSchema',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'items',
  'prefixItems',
  'unevaluatedItems',
  'contains',
  'minContains',
  'maxContains',
  'minItems',
  'maxItems',
  'uniqueItems',
])

/** The keywords above that hold a value of their type where the node names none. */
const UNTYPED_KEYWORDS: ReadonlySet<string> = new Set(
  Object.values(TYPED_KEYWORDS)
    .flat()
    .filter((key) => TYPE_KEYWORDS.has(key)),
)

/** The types whose keywords the generators already read beside a combinator, or not as a member. */
function isOwnType(type: unknown) {
  if (type === undefined) return false
  return [type].flat().every((member) => member !== 'object' && member !== 'null')
}

/** The keywords that may evaluate an array element, so an `unevaluatedItems` beside them
 * does not hold it (Core 2020-12 §11.2). A `$ref` may, as far as this reads. */
const ITEM_EVALUATORS = [
  'items',
  'prefixItems',
  'contains',
  'unevaluatedItems',
  '$ref',
  '$dynamicRef',
] as const

/**
 * Whether `schema` may evaluate an element of the array it applies to: through a keyword of
 * its own, or a subschema applied to the same value (`allOf`, `anyOf`, `oneOf`, `if`,
 * `then`, `else`; `not` keeps no annotation).
 */
function evaluatesItems(schema: unknown): boolean {
  if (!isPlainObject(schema)) return false
  if (ITEM_EVALUATORS.some((key) => schema[key] !== undefined)) return true
  return [...applicatorMembers(schema), schema.if, schema.then, schema.else].some((member) =>
    evaluatesItems(member),
  )
}

/** The members of a node's `allOf`, `anyOf` and `oneOf`, whatever was written there. */
function applicatorMembers(schema: { readonly [k: string]: unknown }) {
  return ['allOf', 'anyOf', 'oneOf'].flatMap((key) => {
    const written = schema[key]
    const list: readonly unknown[] = Array.isArray(written) ? written : []
    return list
  })
}

/**
 * The members a node holds beside an applicator, and the node without them (`rest`).
 *
 * - A `type` that is not `object`, with the keywords of its type. Object keywords beside a
 *   combinator have their own reading (`objectBesideCombinator`), and are left where they are.
 *   With no `type`, the keywords of a list, a string and a number, which hold a value of that
 *   type alone (#740).
 * - A `const` and an `enum`, each a member of its own (`values`), with a `type` or not (#740).
 * - A `oneOf` and an `anyOf`, each a member of its own (`unions`), with the `discriminator` and
 *   the `x-implication-message` that go with it: both apply to the value (Core 2020-12
 *   §10.2.1), so neither is read in place of the other (#643).
 *
 * A keyword's `x-<keyword>-message` goes with it, and the node's `x-error-message` goes with
 * every member too, so a keyword reports the message it reported on the node. What describes
 * or wraps the node stays.
 */
function siblingMembers(schema: { readonly [k: string]: unknown }) {
  const isOneOfKey = (key: string) =>
    key === 'oneOf' || (key === 'discriminator' && schema.oneOf !== undefined)
  const isAnyOfKey = (key: string) =>
    key === 'anyOf' || (key === 'x-implication-message' && schema.anyOf !== undefined)
  const isTyped = isOwnType(schema.type)
  const isUntyped = schema.type === undefined
  // `unevaluatedItems` holds the elements nothing beside it evaluates. In the typed member it
  // would hold those a member beside it evaluates too, so beside such a member it stays on
  // the node, which no generator reads it from (#640).
  const isUnevaluatedMoved = !applicatorMembers(schema).some((member) => evaluatesItems(member))
  const withMessage = (isKeyword: (key: string) => boolean) => (key: string) => {
    if (isKeyword(key)) return true
    const keyword = /^x-(.+)-message$/u.exec(key)?.[1]
    return keyword !== undefined && isKeyword(keyword) && Object.hasOwn(schema, keyword)
  }
  const isUnion = withMessage((key) => isOneOfKey(key) || isAnyOfKey(key))
  const isType = withMessage(
    (key) =>
      (isTyped ? TYPE_KEYWORDS.has(key) : isUntyped && UNTYPED_KEYWORDS.has(key)) &&
      (key !== 'unevaluatedItems' || isUnevaluatedMoved),
  )
  const keys = Object.keys(schema)
  const message = schema['x-error-message']
  const member = (isMember: (key: string) => boolean) => {
    const own = keys.filter((key) => isMember(key) && !(isMember === isType && isUnion(key)))
    if (!own.some((key) => !key.startsWith('x-'))) return []
    const item = Object.fromEntries(own.map((key) => [key, schema[key]]))
    return [message === undefined ? item : { ...item, 'x-error-message': message }]
  }
  const typed = member(isType)
  const unions = [...member(withMessage(isOneOfKey)), ...member(withMessage(isAnyOfKey))]
  const values = ['const', 'enum'].flatMap((keyword) =>
    member(withMessage((key) => key === keyword)),
  )
  const members = [...typed, ...values, ...unions]
  const moved = new Set(members.flatMap((item) => Object.keys(item)))
  moved.delete('x-error-message')
  return {
    members,
    typed,
    values,
    unions,
    rest: Object.fromEntries(
      keys.filter((key) => !moved.has(key)).map((key) => [key, schema[key]]),
    ),
  }
}

/**
 * What is written beside an `allOf` and applies with it, read as members of it: every
 * generator read the union and never the `allOf`, so `{ anyOf: [integer, string], allOf:
 * [{ minimum: 5 }] }` took `1` (#443), and the `allOf` branch read the members only, so
 * `{ type: 'string', allOf: [{ minLength: 1 }] }` took `42` (#441).
 *
 * JSON Schema applies every keyword of a node to the value (Core 2020-12 §7.5, §10.2.1.1).
 */
function withAllOfSiblings(schema: { [k: string]: unknown }) {
  const allOf: unknown = schema.allOf
  if (!Array.isArray(allOf)) return schema
  const written: readonly unknown[] = allOf
  const { members, rest } = siblingMembers(schema)
  if (members.length === 0) return schema
  return { ...rest, allOf: [...members, ...written] }
}

/** The JSON types a value has, as `type` names them: an integer is a `number` too. */
function jsonTypesOf(value: unknown) {
  if (value === null) return ['null']
  if (Array.isArray(value)) return ['array']
  if (typeof value === 'number') {
    return Number.isInteger(value) ? ['integer', 'number'] : ['number']
  }
  return [typeof value]
}

/**
 * Whether every value `branch` takes has one of `types`, by what the branch says of its own
 * type: its `type`, `const` or `enum`, or those of the definition its `$ref` names. A branch
 * that says nothing of its type takes values of every type.
 */
export function isWithinTypes(
  branch: JSONSchema,
  types: readonly string[],
  definitions: { readonly [name: string]: JSONSchema } | undefined,
  seen: ReadonlySet<string> = new Set(),
): boolean {
  const fits = (type: string) =>
    types.includes(type) || (type === 'integer' && types.includes('number'))
  if (branch.nullable === true && !fits('null')) return false
  if (typeof branch.$ref === 'string') {
    const target = seen.has(branch.$ref) ? undefined : definitionOf(branch.$ref, definitions)
    return (
      target !== undefined &&
      isWithinTypes(target, types, definitions, new Set([...seen, branch.$ref]))
    )
  }
  if (branch.type !== undefined) return normalizeTypes(branch.type).every(fits)
  if (branch.const !== undefined) return jsonTypesOf(branch.const).some(fits)
  return branch.enum?.every((value) => jsonTypesOf(value).some(fits)) === true
}

/**
 * A `type` that is not `object` written beside a `oneOf` or an `anyOf`, with no `allOf`, read
 * with the union as the two members of an `allOf`: `{ type: 'array', minItems: 1, items:
 * { required: ['sku'] }, anyOf: [{ maxItems: 1 }, { minItems: 3 }] }` is the array and the
 * union, both applied to the value. Every union branch read its members only, so that node
 * took `[{}]` (#622). `undefined` when the node holds no such pair, or when the type adds
 * nothing to the union: it has no keyword of its own, and every branch keeps to it already
 * (`{ type: 'string', oneOf: [{ const: 'a' }, { const: 'b' }] }`), so the union is read alone.
 *
 * A `oneOf` and an `anyOf` on one node are two members of their own, with the type beside
 * them if there is one: both apply to the value, and the union branch of every generator read
 * the `oneOf` alone, so `{ oneOf: [{ required: ['email'] }, { required: ['phone'] }], anyOf:
 * [{ required: ['first'] }, { required: ['last'] }] }` took `{ email: 'a' }` (#643).
 *
 * A generator reads a node on the string wire as it is written: there each member would read
 * the text on its own, and two values read from one text do not merge (Zod's intersection
 * throws, and ArkType refuses an intersection of two morphs).
 */
export function typeBesideUnion(
  schema: JSONSchema,
  definitions?: { readonly [name: string]: JSONSchema },
) {
  if (!isPlainObject(schema) || schema.allOf !== undefined) return undefined
  const {
    typed: [typed],
    values,
    unions,
    rest,
  } = siblingMembers(schema)
  const [union, otherUnion] = unions
  if (
    union === undefined ||
    (typed === undefined && values.length === 0 && otherUnion === undefined)
  ) {
    return undefined
  }
  const types = [...normalizeTypes(schema.type), ...(schema.nullable === true ? ['null'] : [])]
  const branches = [...(schema.oneOf ?? []), ...(schema.anyOf ?? [])]
  const isTypeOnly =
    typed !== undefined &&
    Object.keys(typed).every((key) => key === 'type' || key === 'x-error-message')
  if (
    otherUnion === undefined &&
    values.length === 0 &&
    isTypeOnly &&
    branches.every((branch) => isWithinTypes(branch, types, definitions))
  ) {
    return undefined
  }
  // Effect types an `allOf` by its first member and checks the others on it, and the type
  // declared beside a recursive schema reads the union. The union comes first, so the type
  // stays the one declared, unless a branch says nothing of the value's type: that branch
  // declares `unknown`, and the type, first, types the value.
  const isUnionFirst = branches.every(
    (branch) =>
      branch.$ref !== undefined ||
      branch.type !== undefined ||
      branch.const !== undefined ||
      branch.enum !== undefined ||
      branch.properties !== undefined ||
      branch.oneOf !== undefined ||
      branch.anyOf !== undefined ||
      branch.allOf !== undefined,
  )
  const typedMembers = [...(typed === undefined ? [] : [typed]), ...values]
  return {
    ...rest,
    allOf: isUnionFirst ? [...unions, ...typedMembers] : [...typedMembers, ...unions],
  }
}

/**
 * A draft 2019-09 `items` list, written as 2020-12 writes it: the list is `prefixItems`, and
 * `additionalItems`, which held the elements after it, is `items` (Core 2020-12 §10.3.1.1,
 * §10.3.1.2). Every generator then reads the list position by position, as it reads
 * `prefixItems`; the list used to be an array of its first schema (#297). `additionalItems`
 * beside an `items` schema states nothing in either draft and is left out.
 */
function withPrefixItems(schema: { [k: string]: unknown }) {
  const { items, additionalItems, ...rest } = schema
  if (!Array.isArray(items)) {
    return additionalItems === undefined
      ? schema
      : { ...rest, ...(items !== undefined && { items }) }
  }
  if (schema.prefixItems !== undefined) return { ...rest, items: additionalItems ?? true }
  return {
    ...rest,
    prefixItems: items,
    ...(additionalItems !== undefined && { items: additionalItems }),
  }
}

/**
 * The keywords that are not assertions or applicators: what identifies or describes a
 * schema, and the OpenAPI 3.0 keywords read around a `$ref` rather than beside it.
 */
const BESIDE_REF_KEYS: ReadonlySet<string> = new Set([
  '$schema',
  '$id',
  '$comment',
  '$anchor',
  '$dynamicAnchor',
  '$dynamicRef',
  '$vocabulary',
  '$defs',
  'definitions',
  'title',
  'description',
  'examples',
  'deprecated',
  'readOnly',
  'writeOnly',
  'nullable',
  'discriminator',
  'xml',
  'externalDocs',
])

/** Whether `key` states something a value has to meet: a keyword with a shape, or `const`. */
export function isAssertion(key: string) {
  return (
    key === 'const' ||
    (Object.hasOwn(SHAPES, key) && !key.startsWith('x-') && !BESIDE_REF_KEYS.has(key))
  )
}

/**
 * A `$ref` with assertions beside it, read as the `allOf` of the two: `{ $ref, minLength }`
 * is `{ allOf: [{ $ref }, { minLength }] }`. Since JSON Schema 2019-09 (Core §8.2.3.1 in
 * 2020-12), which OpenAPI 3.1 and 3.2 take whole, `$ref` is an applicator like any other and
 * the keywords beside it apply to the same value; they were dropped, so `{ $ref, minItems: 1 }`
 * took an empty list (#289). A keyword's `x-<keyword>-message` goes with its keyword. What
 * describes the node, and `nullable`, `default` and the other extensions, stay on it.
 *
 * OpenAPI 3.0 and draft-07 say the keywords beside a `$ref` are ignored. A generator is not
 * told which dialect a schema is written in, and a document that writes `minItems` beside a
 * `$ref` means it, so the current reading is the one taken.
 */
function withRefSiblings(schema: { [k: string]: unknown }) {
  if (typeof schema.$ref !== 'string') return schema
  const moves = (key: string) => {
    if (isAssertion(key)) return true
    const keyword = /^x-(.+)-message$/u.exec(key)?.[1]
    return keyword !== undefined && isAssertion(keyword) && Object.hasOwn(schema, keyword)
  }
  const keys = Object.keys(schema).filter((key) => key !== '$ref')
  // A `type` alone is left where it is: it repeats the type of the schema referred to, and
  // is written beside a `$ref` in a great many documents.
  if (!keys.some((key) => key !== 'type' && isAssertion(key))) return schema
  const beside = Object.fromEntries(keys.filter(moves).map((key) => [key, schema[key]]))
  const kept = Object.fromEntries(
    keys.filter((key) => !moves(key)).map((key) => [key, schema[key]]),
  )
  return { ...kept, allOf: [{ $ref: schema.$ref }, beside] }
}

/**
 * The document with every keyword whose value does not have the keyword's type left out,
 * at every schema position. Data keywords (`const`, `default`, `enum` members, `example`)
 * and extensions are kept as they are. A target that writes no union (Ajv, Yup) passes
 * `hasUnions: false`, and reads a list of types itself.
 */
export function sanitizeSchema(schema: JSONSchema, options?: { readonly hasUnions: boolean }) {
  return isPlainObject(schema) ? sanitizeObject(schema, options?.hasUnions ?? true) : schema
}
