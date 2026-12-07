import {
  INTEGER_WIRE_PATTERN,
  NUMBER_WIRE_PATTERN,
  STRINGBOOL_PATTERN,
  STRINGBOOL_TRUTHY_PATTERN,
  WIRE_PRIMITIVE_ORDER,
} from '../constants/index.js'
import {
  canBeNull,
  canBeString,
  hasCombinator,
  hasNumericKeyword,
  hasStringKeyword,
  isNullable,
  isRecord,
  isStringWireLocation,
} from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { definitionOf, normalizeTypes } from '../utils/index.js'
import { bigintValueLiteral } from './bigint.js'
import { regexSource } from './format.js'
import { withoutParameterSerialization } from './parameter.js'
import { itemsSchemaOf } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/**
 * What the generators share about a value read off the string wire — a query, path,
 * header, cookie or form field — beyond the coercion each library spells its own way.
 */

/** The `type` a typeless wire node reads its text as, from the constraints it carries. */
export function impliedWireType(schema: JSONSchema) {
  if (
    schema.type !== undefined ||
    hasCombinator(schema) ||
    schema.const !== undefined ||
    schema.enum !== undefined ||
    schema.properties !== undefined
  ) {
    return undefined
  }
  const isNumeric = hasNumericKeyword(schema)
  const isString = hasStringKeyword(schema)
  if (isNumeric && !isString) return 'number'
  if (isString && !isNumeric) return 'string'
  return undefined
}

/**
 * The primitive members of a `type` list as a union would list them: `number` already
 * takes every integer, so the two together are one member, and on the wire every member
 * reads text, so the string member is tried last.
 */
export function unionPrimitiveTypes(types: readonly string[], isWire: boolean) {
  const ordered = isWire
    ? WIRE_PRIMITIVE_ORDER.filter((primitiveType) => types.includes(primitiveType))
    : types
  return ordered.filter(
    (primitiveType) =>
      (primitiveType === 'string' ||
        primitiveType === 'number' ||
        primitiveType === 'boolean' ||
        primitiveType === 'integer') &&
      !(primitiveType === 'integer' && types.includes('number')),
  )
}

/** Whether a `type` list is a union of primitives alone: more than one, and no array or object. */
export function isPrimitiveUnion(types: readonly string[], isWire: boolean) {
  return (
    unionPrimitiveTypes(types, isWire).length > 1 &&
    !types.includes('array') &&
    !types.includes('object')
  )
}

/**
 * Whether the text `null` has to be read ahead of a wire node: it takes `null`, and no
 * string, so `null` can only be the value and never the text.
 */
export function isNullTextRead(schema: JSONSchema) {
  return canBeNull(schema) && !canBeString(schema)
}

/**
 * Whether a node matches `null` before its members coerce it: a nullable type, or a
 * `null` among its literals. A combinator coerces `null` to `0` or `false` before a
 * `null` member is tried, so the null has to be matched ahead of it instead.
 */
export function isNullMatchedFirst(schema: JSONSchema) {
  return isNullable(schema) || schema.const === null || schema.enum?.includes(null) === true
}

/** A wire array sent once arrives as its one element: wrapped, it is an array of one. */
export function wireArrayOnce(param: string) {
  return `(${param})=>(${param}===undefined||globalThis.Array.isArray(${param})?${param}:[${param}])`
}

/** The same for a nullable wire array: a `null` stays `null`, not an array of one. */
export function wireArrayOrNull(param: string) {
  return `(${param})=>(${param}===undefined||${param}===null||globalThis.Array.isArray(${param})?${param}:[${param}])`
}

/** The text `null` on the wire, read as the `null` a nullable non-string schema takes. */
export function wireNullText(param: string) {
  return `(${param})=>(${param}==='null'?null:${param})`
}

/**
 * A parameter object answers an `Object.prototype` name it was not sent with the inherited
 * member. Copied onto a null-prototype object, it holds only what the request carried.
 */
export function ownProperties(param: string) {
  return `(${param})=>(typeof ${param}==="object"&&${param}!==null&&!globalThis.Array.isArray(${param})?globalThis.Object.assign(globalThis.Object.create(null),${param}):${param})`
}

/** The regex literal of integer text on the wire. */
export function integerWirePattern() {
  return regexSource(INTEGER_WIRE_PATTERN)
}

/** The regex literal of JSON number text on the wire. */
export function numberWirePattern() {
  return regexSource(NUMBER_WIRE_PATTERN)
}

/**
 * Whether wire text for these literals is an integer or a number. An integer rejects
 * exponents and fractions; a number follows the JSON number grammar.
 */
export function wireNumericKind(schema: JSONSchema, values: readonly unknown[]) {
  const types = schema.type
  if (types === 'number') return 'number'
  if (types === 'integer') return 'integer'
  if (Array.isArray(types) && types.includes('number')) return 'number'
  if (Array.isArray(types) && types.includes('integer')) return 'integer'
  if (values.every((value) => typeof value === 'number' && Number.isInteger(value))) {
    return 'integer'
  }
  return 'number'
}

/**
 * The wire texts of an enum that mixes strings, numbers and booleans, each paired with
 * the member it reads as (#217). A text a string member spells is that string, so only the
 * other members' texts are read, each as its exact `String()` text: `"1.0"` is not `1`, and
 * `"yes"` is not `true`. `undefined` when the enum holds one kind only, or a value with no
 * single text (an object, a non-finite number).
 */
export function mixedWireTexts(values: readonly unknown[]) {
  if (!values.every((v) => typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v))) {
    return undefined
  }
  // An enum of one kind is read by that kind's own path.
  if (new Set(values.map((v) => typeof v)).size < 2) return undefined
  const strings = new Set(values.filter((v) => typeof v === 'string'))
  const others = values.filter(
    (v): v is number | boolean => typeof v === 'number' || typeof v === 'boolean',
  )
  return others.map((v) => [String(v), v] as const).filter(([text]) => !strings.has(text))
}

/**
 * The members of a mixed enum that no wire text reads as (#292): a string member spells
 * their text, so the text reads as that string.
 */
export function shadowedWireMembers(values: readonly unknown[]) {
  const texts = mixedWireTexts(values)
  if (texts === undefined) return []
  const read = new Set(texts.map(([, value]) => value))
  return values.filter(
    (v): v is number | boolean => (typeof v === 'number' || typeof v === 'boolean') && !read.has(v),
  )
}

/**
 * Whether `schema` checks `value` against an enum that no wire text reads it as: its own
 * `enum`, its `$ref` target's, or an `allOf` / `anyOf` / `oneOf` member's. A reference
 * already being followed ends the walk, so a cycle does too.
 */
function hasShadowedMember(
  schema: JSONSchema,
  value: number | boolean,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
): boolean {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof schema !== 'object' || schema === null) return false
  const ref = schema.$ref
  if (ref !== undefined) {
    const target = reading.has(ref) ? undefined : definitionOf(ref, definitions)
    return (
      target !== undefined &&
      hasShadowedMember(target, value, definitions, new Set([...reading, ref]))
    )
  }
  const values = schema.enum?.filter((member) => member !== null) ?? []
  if (shadowedWireMembers(values).includes(value)) return true
  return [...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].some(
    (member) => hasShadowedMember(member, value, definitions, reading),
  )
}

/**
 * Whether a wire node's `default` is an enum member no wire text reads as (#292): in the
 * node's own `enum`, its `$ref` target's or an `allOf` / `anyOf` / `oneOf` member's. Spelled
 * as its text, such a default would read as the string member, so it is given as the member.
 */
export function isShadowedWireDefault(schema: JSONSchema, definitions?: SchemaDefinitions) {
  const value = schema.default
  if (typeof value !== 'number' && typeof value !== 'boolean') return false
  return hasShadowedMember(schema, value, definitions, new Set())
}

/**
 * What a node takes on the string wire: its `text`, which a reader of its own reads into the
 * value, the `value` itself (`x-coerce: false`), or `any` input (it reads none).
 */
type WireInput = 'text' | 'value' | 'any'

/** What nodes given the same input take: the value if one does, else text if one reads it. */
function combinedWireInput(inputs: readonly WireInput[]) {
  if (inputs.includes('value')) return 'value'
  return inputs.includes('text') ? 'text' : 'any'
}

/** {@link wireInputOf} for one node, with the references already being followed. */
function nodeWireInput(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
): WireInput {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof schema !== 'object' || schema === null) return 'any'
  const ref = schema.$ref
  if (ref !== undefined) {
    const target = reading.has(ref) ? undefined : definitionOf(ref, definitions)
    return target === undefined
      ? 'any'
      : nodeWireInput(target, definitions, new Set([...reading, ref]))
  }
  const members = [...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])]
  if (members.length > 0) {
    return combinedWireInput(members.map((member) => nodeWireInput(member, definitions, reading)))
  }
  // An array's elements are read by its items, whatever `x-coerce` the array carries.
  const types = normalizeTypes(schema.type)
  if (
    types.includes('array') &&
    !WIRE_PRIMITIVE_ORDER.some((primitiveType) => types.includes(primitiveType))
  ) {
    const items = itemsSchemaOf(schema.items)
    const elements = [...(schema.prefixItems ?? []), ...(items === undefined ? [] : [items])]
    return combinedWireInput(
      elements.map((element) => nodeWireInput(element, definitions, reading)),
    )
  }
  if (schema['x-coerce'] === false) return 'value'
  const hasReader =
    schema.type !== undefined ||
    schema.enum !== undefined ||
    schema.const !== undefined ||
    schema.properties !== undefined ||
    impliedWireType(schema) !== undefined
  return hasReader ? 'text' : 'any'
}

/**
 * What a default handed to each of `nodes` has to be on the string wire (#406): `text` when one
 * of them reads text and none takes the value, `value` when one takes it (`x-coerce: false`),
 * and `any` when none reads anything, so no text would be read back. A `$ref` reads as the
 * definition it names, and a combinator as its members, so an `x-coerce` beside either is not
 * looked at. A definition `definitions` lacks, or a reference already being followed, reads
 * nothing known.
 */
export function wireInputOf(nodes: readonly JSONSchema[], definitions?: SchemaDefinitions) {
  return combinedWireInput(nodes.map((node) => nodeWireInput(node, definitions, new Set())))
}

/** Keywords whose value maps names to schemas, so a name there is never a keyword. */
const SCHEMA_MAP_KEYWORDS = new Set([
  'properties',
  'patternProperties',
  'dependentSchemas',
  'dependencies',
  '$defs',
  'definitions',
])

/**
 * Keywords no wire text is read through: data (`const`, `default`, `enum`, `example`,
 * `examples`), `not`, whose members are refused rather than read, and `propertyNames`, which
 * checks keys.
 */
const UNREAD_KEYWORDS = new Set([
  'const',
  'default',
  'enum',
  'example',
  'examples',
  'not',
  'propertyNames',
])

/**
 * The enums the values read off the wire are held to.
 *
 * @yields each `enum` list, in document order
 */
function* wireEnums(node: unknown): Generator<readonly unknown[]> {
  if (Array.isArray(node)) {
    for (const item of node) yield* wireEnums(item)
    return
  }
  if (!isRecord(node)) return
  const values: unknown = node.enum
  if (Array.isArray(values) && node['x-coerce'] !== false) yield values
  for (const [key, value] of Object.entries(node)) {
    if (UNREAD_KEYWORDS.has(key) || key.startsWith('x-')) continue
    if (SCHEMA_MAP_KEYWORDS.has(key) && isRecord(value) && !Array.isArray(value)) {
      for (const schema of Object.values(value)) yield* wireEnums(schema)
    } else {
      yield* wireEnums(value)
    }
  }
}

/**
 * The comment lines a document read off the string wire opens with: one for each enum member
 * no wire text reads as, since a string member spells its text (#292). Zod, Valibot, ArkType
 * and Effect write them, the targets that read a mixed enum's text; a node with
 * `x-coerce: false` reads none.
 */
export function shadowedWireMemberComments(schema: JSONSchema, options: EmitOptions | undefined) {
  // The nodes of a parameter whose text is a JSON document read no wire text.
  if (!isStringWireLocation(withoutParameterSerialization(options).paramIn)) return []
  const comments = new Set<string>()
  for (const values of wireEnums(schema)) {
    for (const member of shadowedWireMembers(values.filter((value) => value !== null))) {
      const text = String(member)
      comments.add(
        `// ⚠️ enum member ${text} is never read from the wire: its text ${JSON.stringify(text)} reads as the string member`,
      )
    }
  }
  return [...comments]
}

/**
 * An expression that reads `param` as the member its wire text spells, else as itself. The
 * number members of a 64-bit enum (`isBigint`) are read as the bigint literals its members are
 * written with (#407).
 */
export function mixedWireRead(
  texts: readonly (readonly [string, number | boolean])[],
  param: string,
  isBigint = false,
) {
  return texts.reduceRight(
    (rest, [text, value]) =>
      `${param}===${JSON.stringify(text)}?${typeof value === 'number' && isBigint ? bigintValueLiteral(value) : String(value)}:${rest}`,
    param,
  )
}

/** The regex literal of every spelling of a boolean on the wire. */
export function stringboolPattern() {
  return regexSource(STRINGBOOL_PATTERN)
}

/** The regex literal of the spellings that read as `true`. */
export function stringboolTruthyPattern() {
  return regexSource(STRINGBOOL_TRUTHY_PATTERN)
}

/**
 * {@link STRINGBOOL_PATTERN} as a JSON Schema `pattern`, which is a string and has no
 * flags: each letter is spelled as a class of both its cases (`[Tt][Rr][Uu][Ee]`), so the
 * text matches exactly what the `i` flag matches.
 */
export function stringboolPatternText() {
  return STRINGBOOL_PATTERN.source.replaceAll(
    /[a-z]/g,
    (letter) => `[${letter.toUpperCase()}${letter}]`,
  )
}

/**
 * A default value as it is spelled on the string wire, where a coerced schema's input
 * is text: a scalar as its text, an array element by element, `null` and objects as
 * they are.
 */
export function wireDefaultValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(wireDefaultValue)
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
    return String(value)
  }
  return value
}
