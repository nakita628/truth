import { isPlainObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'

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

const SHAPES: { readonly [keyword: string]: Shape } = {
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
}

/** A schema position holds an object or a boolean schema. */
function isSchemaValue(value: unknown) {
  return typeof value === 'boolean' || isPlainObject(value)
}

function sanitizeNode(node: unknown) {
  return isPlainObject(node) ? sanitizeObject(node) : node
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
function conform(shape: Shape, value: unknown): unknown {
  switch (shape) {
    case 'string':
      return typeof value === 'string' ? value : undefined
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
      return isSchemaValue(value) ? sanitizeNode(value) : undefined
    case 'schemaOrList':
      return Array.isArray(value) ? conform('positions', value) : conform('schema', value)
    case 'positions':
      // A member that is not a schema says nothing about its position: any value. It is
      // kept, so the positions after it stay where they are.
      return Array.isArray(value)
        ? value.map((member) => (isSchemaValue(member) ? sanitizeNode(member) : {}))
        : undefined
    case 'schemaList':
      return Array.isArray(value) ? value.filter(isSchemaValue).map(sanitizeNode) : undefined
    case 'schemaMap':
      // A member that is not a schema says nothing about its value: any value.
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).map(([k, v]) => [k, isSchemaValue(v) ? sanitizeNode(v) : {}]),
          )
        : undefined
    case 'dependentRequired':
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).flatMap(([k, v]) => {
              const names = conform('stringList', v)
              return names === undefined ? [] : [[k, names]]
            }),
          )
        : undefined
    case 'dependencies':
      return isPlainObject(value)
        ? Object.fromEntries(
            Object.entries(value).flatMap(([k, v]) => {
              const conformed = Array.isArray(v) ? conform('stringList', v) : conform('schema', v)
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

/** Whether a key is one of the `x-*-message` extensions, `x-error-message` included. */
function isMessageKey(key: string) {
  return key.startsWith('x-') && key.endsWith('-message')
}

function sanitizeObject(schema: { readonly [k: string]: unknown }) {
  const out: { [k: string]: unknown } = {}
  for (const [key, value] of Object.entries(schema)) {
    // An empty message is no message: the keyword falls back to `x-error-message`, then to
    // the validator's own text, in every target (#358).
    if (value === '' && isMessageKey(key)) continue
    const shape = Object.hasOwn(SHAPES, key) ? SHAPES[key] : undefined
    if (shape === undefined) {
      out[key] = value
      continue
    }
    const conformed = conform(shape, value)
    if (conformed !== undefined) out[key] = conformed
  }
  return withAllOfSiblings(withConditionalMember(withRefSiblings(withPrefixItems(out))))
}

function isConditionalKey(key: string) {
  return key === 'if' || key === 'then' || key === 'else'
}

/**
 * An `if` / `then` / `else` beside an `allOf`, `anyOf` or `oneOf`, read as one more `allOf`
 * member. The combinator branches of the generators read their members only, so the
 * conditional was dropped: `{ oneOf: [{ type: 'object' }], if: { required: ['a'] }, then:
 * { required: ['b'] } }` took `{ a: 1 }` (#377). As a member of its own it is read as a
 * conditional on a node with no `type` is: it holds an object, and tests `if` against the
 * parsed value, as a typed node does. A node that also closes its keys with
 * `unevaluatedProperties` is left as it is: which keys a branch evaluates is read from the
 * node itself.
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
  return {
    ...pick((key) => !isConditionalKey(key)),
    allOf: [...members, pick(isConditionalKey)],
  }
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

/** The types whose keywords the generators already read beside a combinator, or not as a member. */
function isOwnType(type: unknown) {
  if (type === undefined) return false
  return [type].flat().every((member) => member !== 'object' && member !== 'null')
}

/**
 * What is written beside an `allOf` and applies with it, read as members of it.
 *
 * - A `oneOf` or an `anyOf` (with the `discriminator` that goes with it) is one more member:
 *   every generator read the union and never the `allOf`, so `{ anyOf: [integer, string],
 *   allOf: [{ minimum: 5 }] }` took `1` (#443).
 * - A `type` that is not `object`, with the keywords of its type, is one more member too:
 *   the `allOf` branch read the members only, so `{ type: 'string', allOf: [{ minLength: 1 }] }`
 *   took `42` (#441). Object keywords beside a combinator have their own reading
 *   (`objectBesideCombinator`), and are left where they are.
 *
 * JSON Schema applies every keyword of a node to the value (Core 2020-12 §7.5, §10.2.1.1).
 * A keyword's `x-<keyword>-message` goes with it; what describes or wraps the node stays.
 */
function withAllOfSiblings(schema: { [k: string]: unknown }) {
  const allOf: unknown = schema.allOf
  if (!Array.isArray(allOf)) return schema
  const written: readonly unknown[] = allOf
  const isUnionKey = (key: string) =>
    key === 'oneOf' || key === 'anyOf' || (key === 'discriminator' && schema.oneOf !== undefined)
  const isTyped = isOwnType(schema.type)
  const withMessage = (isKeyword: (key: string) => boolean) => (key: string) => {
    if (isKeyword(key)) return true
    const keyword = /^x-(.+)-message$/u.exec(key)?.[1]
    return keyword !== undefined && isKeyword(keyword) && Object.hasOwn(schema, keyword)
  }
  const isUnion = withMessage(isUnionKey)
  const isType = withMessage((key) => isTyped && TYPE_KEYWORDS.has(key))
  const keys = Object.keys(schema)
  const member = (isMember: (key: string) => boolean) => {
    const own = keys.filter((key) => isMember(key) && !(isMember === isType && isUnion(key)))
    return own.some((key) => !key.startsWith('x-'))
      ? [Object.fromEntries(own.map((key) => [key, schema[key]]))]
      : []
  }
  const members = [...member(isType), ...member(isUnion)]
  if (members.length === 0) return schema
  const moved = new Set(members.flatMap((item) => Object.keys(item)))
  return {
    ...Object.fromEntries(keys.filter((key) => !moved.has(key)).map((key) => [key, schema[key]])),
    allOf: [...members, ...written],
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
function isAssertion(key: string) {
  return key === 'const' || (Object.hasOwn(SHAPES, key) && !BESIDE_REF_KEYS.has(key))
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
 * and extensions are kept as they are.
 */
export function sanitizeSchema(schema: JSONSchema) {
  return isPlainObject(schema) ? sanitizeObject(schema) : schema
}
