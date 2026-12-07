import {
  INTEGER_TEXT_PATTERN,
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
  isSchemaNode,
  isSchemaObject,
  isStringWireLocation,
} from '../guard/index.js'
import type { EmitOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { coerceDefault, definitionOf, normalizeTypes } from '../utils/index.js'
import { bigintValueLiteral, bigintWireText } from './bigint.js'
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
 * How a lone `const` member of a union reads the string wire (#409), as the generators' literal
 * path reads it: a string as exactly its text, `null` as `"null"`, a boolean as the spellings
 * `z.stringbool()` reads, a number as the integer or number text that is its value, and a 64-bit
 * integer as any digits that are. `undefined` when it reads no text: `x-coerce: false` takes the
 * value, and an object or array has none.
 */
function constWireKind(schema: JSONSchema) {
  const value = schema.const
  if (typeof value === 'string') return 'string'
  if (schema['x-coerce'] === false) return undefined
  if (value === null) return 'null'
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  if (schema.format === 'int64' || schema.format === 'uint64') {
    return Number.isInteger(value) ? 'int64' : undefined
  }
  return wireNumericKind(schema, [value])
}

/** How a lone `const` member reads the string wire; see {@link constWireKind}. */
type ConstWireKind = NonNullable<ReturnType<typeof constWireKind>>

/** Whether a `const` member that reads the wire as `kind` reads `text` as its `value`. */
function isReadAsConst(kind: ConstWireKind, value: unknown, text: string) {
  if (kind === 'string') return text === value
  if (kind === 'null') return text === 'null'
  if (kind === 'boolean') {
    return STRINGBOOL_PATTERN.test(text) && STRINGBOOL_TRUTHY_PATTERN.test(text) === value
  }
  if (typeof value !== 'number') return false
  if (kind === 'int64') return INTEGER_TEXT_PATTERN.test(text) && BigInt(text) === BigInt(value)
  const pattern = kind === 'integer' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN
  return pattern.test(text) && Number(text) === value
}

/**
 * The text a `const` member's value is spelled with on the wire, and every text the member
 * reads when there are few to list: the one of a string, `null` or a safe integer, and `"-0"`
 * beside zero. A boolean's other spellings, a number's decimal forms and a 64-bit integer's
 * leading zeros are not listed.
 */
function constWireTexts(kind: ConstWireKind, value: unknown) {
  if (typeof value === 'string') return { text: value, texts: [value] }
  if (kind === 'null') return { text: 'null', texts: ['null'] }
  const text = kind === 'boolean' || kind === 'number' ? String(value) : bigintWireText(value)
  if (kind !== 'integer' || typeof value !== 'number' || !Number.isSafeInteger(value)) {
    return { text, texts: undefined }
  }
  return { text, texts: value === 0 ? ['0', '-0'] : [text] }
}

/** Whether a node reads nothing beside its `const` or `$ref`: no `enum`, combinator or nullability. */
function isReadAlone(schema: JSONSchema) {
  return schema.enum === undefined && !hasCombinator(schema) && !isNullable(schema)
}

/** How a union member that reads like a lone `const` reads the wire, and the value it reads. */
type ConstReader = { readonly kind: ConstWireKind | undefined; readonly value: unknown }

/**
 * How a union member reads the string wire when it reads like a lone `const` (#409): the `null`
 * type (with no `const` or `const: null`) as "null", a `const` with nothing else that reads as
 * its value's text, and a one-value `enum` with no `null` as a `const` of that value (#421). A
 * `$ref` with nothing beside it that reads (no `type`, which an array of `$ref` items is read
 * by) is the definition it names (#421); a definition `definitions` lacks, or a reference
 * already being followed, ends the walk. `undefined` for any other member: a bare
 * `nullable: true` takes any text, so it is no lone const.
 */
function constReaderOf(
  member: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
): ConstReader | undefined {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof member !== 'object' || member === null) return undefined
  const ref = member.$ref
  if (ref !== undefined) {
    const isAlone = member.const === undefined && member.type === undefined && isReadAlone(member)
    const target = !isAlone || reading.has(ref) ? undefined : definitionOf(ref, definitions)
    return target === undefined
      ? undefined
      : constReaderOf(target, definitions, new Set([...reading, ref]))
  }
  const types = normalizeTypes(member.type)
  if (types.length === 1 && types[0] === 'null' && (member.const ?? null) === null) {
    return { kind: member['x-coerce'] === false ? undefined : 'null', value: null }
  }
  const { enum: values, ...rest } = member
  const [only, ...others] = values ?? []
  if (only !== undefined && only !== null && others.length === 0 && member.const === undefined) {
    return constReaderOf({ ...rest, const: only }, definitions, reading)
  }
  if (member.const === undefined || !isReadAlone(member)) return undefined
  return { kind: constWireKind(member), value: member.const }
}

/**
 * What each member of a union of lone `const`s reads off the string wire, in member order
 * (#409). A text is read by the first member that takes it, so an earlier member can take the
 * text a later one's value is spelled with: `by` is the member that text reaches when that is
 * an earlier one, and `isHidden` says every text the member reads reaches an earlier one, as a
 * repeated member's do. `undefined` unless every member reads like a lone `const`
 * ({@link constReaderOf}).
 */
function constUnionReads(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
) {
  const readers: ConstReader[] = []
  for (const member of members) {
    const reader = constReaderOf(member, definitions, new Set())
    if (reader === undefined) return undefined
    readers.push(reader)
  }
  return readers.map(({ kind, value }, index) => {
    const earlier = readers.slice(0, index)
    const firstReader = (text: string) =>
      earlier.find(
        (other) => other.kind !== undefined && isReadAsConst(other.kind, other.value, text),
      )
    if (kind === undefined) return { kind, value, text: undefined, by: undefined, isHidden: false }
    const { text, texts } = constWireTexts(kind, value)
    const isHidden =
      texts === undefined
        ? earlier.some((other) => other.kind === kind && other.value === value)
        : texts.every((each) => firstReader(each) !== undefined)
    return { kind, value, text, by: firstReader(text), isHidden }
  })
}

/** A union member's value as a comment names it: a string quoted, apart from the number it spells. */
function spelledMember(value: unknown) {
  return typeof value === 'string' ? JSON.stringify(value) : String(value)
}

/**
 * The comment lines for the members of a union of lone `const`s that no wire text reads as
 * (#409): every text such a member reads reaches an earlier member with another value first.
 * A `$ref` member reads as what `definitions` holds for it (#421).
 */
function hiddenConstMemberComments(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
) {
  return (constUnionReads(members, definitions) ?? []).flatMap(({ value, text, by, isHidden }) =>
    isHidden && by !== undefined && by.value !== value
      ? [
          `// ⚠️ union member ${spelledMember(value)} is never read from the wire: its text ${JSON.stringify(text)} reads as the earlier member ${spelledMember(by.value)}`,
        ]
      : [],
  )
}

/**
 * The members of a union of lone `const`s whose text an earlier member with another value reads
 * (#409), each with that value: a number or boolean, which Valibot lets take its own value too,
 * so a `default` on it is given as the member. A string is the text it is read from, so it
 * cannot be told apart, and a 64-bit integer's default is not written as a bigint there. A
 * `$ref` member holds the value of what `definitions` holds for it (#421).
 */
export function textShadowedConstMembers(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
) {
  const reads = constUnionReads(members, definitions) ?? []
  return reads.flatMap(({ kind, value, by }, index) => {
    const member = members[index]
    const isShadowed =
      (kind === 'integer' || kind === 'number' || kind === 'boolean') &&
      by !== undefined &&
      by.value !== value
    return member !== undefined && isShadowed ? [{ member, value }] : []
  })
}

/**
 * Whether `schema` checks `value` against an enum that no wire text reads it as, or against a
 * union of `const`s whose member's text an earlier member reads (#409): its own, its `$ref`
 * target's, or an `allOf` / `anyOf` / `oneOf` member's. A reference already being followed ends
 * the walk, so a cycle does too.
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
  const isConstMember = (members: readonly JSONSchema[] | undefined) =>
    members !== undefined &&
    textShadowedConstMembers(members, definitions).some((shadowed) => shadowed.value === value)
  if (isConstMember(schema.anyOf) || isConstMember(schema.oneOf)) return true
  return [...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].some(
    (member) => hasShadowedMember(member, value, definitions, reading),
  )
}

/**
 * Whether a wire node's `default` is an enum member no wire text reads as (#292), or a member
 * of a union of `const`s whose text an earlier member reads (#409): in the node's own `enum` or
 * union, its `$ref` target's or an `allOf` / `anyOf` / `oneOf` member's. Spelled as its text,
 * such a default would read as that other member, so it is given as the member.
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

/** Whether a node takes `value` as it is written, as a value of its own (`coerceDefault`). */
function isTakenAsIs(schema: JSONSchema, value: unknown, definitions?: SchemaDefinitions) {
  const result = coerceDefault(schema, value, definitions)
  return result.keep && result.value === value
}

/**
 * {@link wireInputOf} for one node, with the references already being followed. `value` is the
 * default the node is handed, `undefined` when it is not known.
 */
function nodeWireInput(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
  value: unknown,
): WireInput {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof schema !== 'object' || schema === null) return 'any'
  const read = (node: JSONSchema, input: unknown) =>
    nodeWireInput(node, definitions, reading, input)
  const ref = schema.$ref
  if (ref !== undefined) {
    const target = reading.has(ref) ? undefined : definitionOf(ref, definitions)
    return target === undefined
      ? 'any'
      : nodeWireInput(target, definitions, new Set([...reading, ref]), value)
  }
  // Every `allOf` member reads the input. A union needs one member to read a known default: one
  // that takes it as it is written, so the others are left out. When those read the wire
  // differently, which one reads it is up to constraints this doesn't check (`minimum`, a
  // `pattern`), so the union reads it as its own `x-coerce` says, as a node with a reader of its
  // own does.
  const unionInputs = (members: readonly JSONSchema[]): readonly WireInput[] => {
    const takers =
      value === undefined ? [] : members.filter((member) => isTakenAsIs(member, value, definitions))
    const inputs = (takers.length > 0 ? takers : members).map((member) => read(member, value))
    if (takers.length === 0 || !inputs.includes('text') || !inputs.includes('value')) return inputs
    return [schema['x-coerce'] === false ? 'value' : 'text']
  }
  const memberInputs = [
    ...(schema.allOf ?? []).map((member) => read(member, value)),
    ...unionInputs(schema.anyOf ?? []),
    ...unionInputs(schema.oneOf ?? []),
  ]
  if (memberInputs.length > 0) return combinedWireInput(memberInputs)
  // An array's elements are read by its items, whatever `x-coerce` the array carries: as the
  // generators emit it, a tuple's by its `prefixItems` and then an `unevaluatedItems` schema
  // (its `items` is not read), and other arrays' by `items` (a draft-04 list by its first).
  const types = normalizeTypes(schema.type)
  if (
    types.includes('array') &&
    !WIRE_PRIMITIVE_ORDER.some((primitiveType) => types.includes(primitiveType))
  ) {
    const prefix = schema.prefixItems ?? []
    const rest =
      prefix.length === 0
        ? itemsSchemaOf(schema.items)
        : isSchemaObject(schema.unevaluatedItems)
          ? schema.unevaluatedItems
          : undefined
    // A known default's elements are each read by the position they land on.
    const elementInputs = Array.isArray(value)
      ? value.map((element: unknown, index) => {
          const position = index < prefix.length ? prefix[index] : rest
          return position === undefined ? 'any' : read(position, element)
        })
      : [...prefix, ...(rest === undefined ? [] : [rest])].map((position) =>
          read(position, undefined),
        )
    return combinedWireInput(elementInputs)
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
 * definition it names, a combinator as its members and an array as its items, so an
 * `x-coerce` beside any of them is not looked at (#415). With the default `value` known, a
 * union reads it through the members that take it as it is written (as its own `x-coerce` says
 * when those read the wire differently), and an array each element through the position it
 * lands on. A definition `definitions` lacks, or a reference already being followed, reads
 * nothing known.
 */
export function wireInputOf(
  nodes: readonly JSONSchema[],
  definitions?: SchemaDefinitions,
  value?: unknown,
) {
  return combinedWireInput(nodes.map((node) => nodeWireInput(node, definitions, new Set(), value)))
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
 * The nodes the values read off the wire are held to.
 *
 * @yields each node, in document order
 */
function* wireNodes(node: unknown): Generator<{ readonly [k: string]: unknown }> {
  if (Array.isArray(node)) {
    for (const item of node) yield* wireNodes(item)
    return
  }
  if (!isRecord(node)) return
  yield node
  for (const [key, value] of Object.entries(node)) {
    if (UNREAD_KEYWORDS.has(key) || key.startsWith('x-')) continue
    if (SCHEMA_MAP_KEYWORDS.has(key) && isRecord(value) && !Array.isArray(value)) {
      for (const schema of Object.values(value)) yield* wireNodes(schema)
    } else {
      yield* wireNodes(value)
    }
  }
}

/**
 * The comment lines a document read off the string wire opens with: one for each enum member
 * no wire text reads as, since a string member spells its text (#292), and one for each member
 * of a union of `const`s whose every text an earlier member reads first (#409), a `$ref` member
 * read as what `options.definitions` holds for it (#421). Zod, Valibot, ArkType and Effect
 * write them, the targets that read a mixed enum's text and try a union's members in order; an
 * enum with `x-coerce: false` reads none.
 */
export function shadowedWireMemberComments(schema: JSONSchema, options: EmitOptions | undefined) {
  // The nodes of a parameter whose text is a JSON document read no wire text.
  if (!isStringWireLocation(withoutParameterSerialization(options).paramIn)) return []
  const comments = new Set<string>()
  for (const node of wireNodes(schema)) {
    const values: unknown = node.enum
    if (Array.isArray(values) && node['x-coerce'] !== false) {
      for (const member of shadowedWireMembers(values.filter((value) => value !== null))) {
        const text = String(member)
        comments.add(
          `// ⚠️ enum member ${text} is never read from the wire: its text ${JSON.stringify(text)} reads as the string member`,
        )
      }
    }
    // With `x-coerce: false` on the union itself, Zod reads a `oneOf` as an exclusive `z.xor`
    // and ArkType's union is unordered, so member order decides nothing there.
    for (const members of node['x-coerce'] === false ? [] : [node.anyOf, node.oneOf]) {
      if (!Array.isArray(members) || !members.every(isSchemaNode)) continue
      for (const comment of hiddenConstMemberComments(members, options?.definitions)) {
        comments.add(comment)
      }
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
