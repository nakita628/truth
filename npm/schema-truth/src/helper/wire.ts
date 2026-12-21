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
import { normalizeTypes, walkOnce } from '../utils/index.js'
import { bigintValueLiteral, bigintWireText, defaultBigintFormat } from './bigint.js'
import { coerceDefault, definitionOf } from './default.js'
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

/** Keywords beside a union member's `type` or members that change no text it reads. */
const READ_FREE_KEYWORDS = new Set([
  '$comment',
  'default',
  'deprecated',
  'description',
  'example',
  'examples',
  'externalDocs',
  'readOnly',
  'title',
  'writeOnly',
  'x-coerce',
])

/** Whether a keyword changes no text a node reads: an annotation, a message or `x-coerce`. */
function isReadFree(keyword: string) {
  return (
    READ_FREE_KEYWORDS.has(keyword) || (keyword.startsWith('x-') && keyword.endsWith('-message'))
  )
}

/**
 * How one reader of a union reads the string wire (#409, #423): a `const` as
 * {@link constWireKind} says, a `type` that reads every text of its kind (a boolean the
 * stringbool spellings, an integer every integer text, a number every number text, a string
 * every text), or no text at all (`x-coerce: false`, a `const` that has none).
 */
type WireReader =
  | { readonly reads: 'const'; readonly kind: ConstWireKind; readonly value: unknown }
  | { readonly reads: 'boolean' | 'integer' | 'number' | 'string' }
  | { readonly reads: 'nothing' }

/**
 * The reader of a union member that reads like a lone `const` (#409): the `null` type (with no
 * `const` or `const: null`) reads "null", a `const` with nothing else that reads its value's
 * text, and a one-value `enum` with no `null` reads as a `const` of that value (#421).
 * `undefined` for any other member: a bare `nullable: true` takes any text, so it is no lone
 * const.
 */
function constReaderOf(member: JSONSchema): WireReader | undefined {
  const types = normalizeTypes(member.type)
  if (types.length === 1 && types[0] === 'null' && (member.const ?? null) === null) {
    return member['x-coerce'] === false
      ? { reads: 'nothing' }
      : { reads: 'const', kind: 'null', value: null }
  }
  const { enum: values, ...rest } = member
  const [only, ...others] = values ?? []
  if (only !== undefined && only !== null && others.length === 0 && member.const === undefined) {
    return constReaderOf({ ...rest, const: only })
  }
  if (member.const === undefined || !isReadAlone(member)) return undefined
  const kind = constWireKind(member)
  return kind === undefined ? { reads: 'nothing' } : { reads: 'const', kind, value: member.const }
}

/**
 * The reader of a union member that is one primitive `type` and nothing else that reads (#423).
 * `x-coerce: false` takes the value, so it reads no text, apart from a string's, which is text.
 * `undefined` for a type that checks more than its kind (a `format`, a bound, a pattern), for
 * several types, and for any other type.
 */
function typeReaderOf(member: JSONSchema): WireReader | undefined {
  const [type, ...others] = normalizeTypes(member.type)
  const isPlain = Object.keys(member).every((keyword) => keyword === 'type' || isReadFree(keyword))
  if (!isPlain || others.length > 0) return undefined
  if (type === 'string') return { reads: 'string' }
  if (type !== 'boolean' && type !== 'integer' && type !== 'number') return undefined
  return member['x-coerce'] === false ? { reads: 'nothing' } : { reads: type }
}

/**
 * The members of a nested union, which reads what they read in their order (#423): an `anyOf`
 * or a `oneOf` with nothing beside it that reads. `x-coerce: false` on it makes Zod read a
 * `oneOf` as an exclusive `z.xor` and ArkType's union unordered, so member order decides
 * nothing there, and a union of no members takes any value.
 */
function nestedUnionMembers(member: JSONSchema) {
  const members = member.anyOf ?? member.oneOf
  if (members === undefined || members.length === 0 || member['x-coerce'] === false) {
    return undefined
  }
  const isPlain = Object.keys(member).every(
    (keyword) =>
      (keyword === 'anyOf' || keyword === 'oneOf' || isReadFree(keyword)) &&
      (keyword !== 'oneOf' || member.anyOf === undefined),
  )
  return isPlain ? members : undefined
}

/** One reader of a union, with the index of the member it belongs to. */
type UnionReader = { readonly index: number; readonly reader: WireReader | undefined }

/**
 * Every reader of a union's members, in the order the union tries them: a text is read by the
 * first reader that takes it (#409). `undefined` stands for a reader the walk can't work out.
 * A `$ref` with nothing beside it that reads (no `type`, which an array of `$ref` items is read
 * by) is the definition it names (#421); a definition `definitions` lacks, or a reference
 * already being followed, can't be worked out, and a definition read already reads nothing the
 * first one left, so each is read once. A nested union reads what its members read (#423):
 * `nested` holds each one written in place, with the position its readers start at.
 */
function unionWalk(members: readonly JSONSchema[], definitions: SchemaDefinitions | undefined) {
  const readers: UnionReader[] = []
  const nested: { readonly node: JSONSchema; readonly start: number }[] = []
  const done = new Set<string>()
  function visit(member: JSONSchema, index: number, following: ReadonlySet<string>) {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof member !== 'object' || member === null) {
      readers.push({ index, reader: undefined })
      return
    }
    const ref = member.$ref
    if (ref !== undefined) {
      const isAlone = member.const === undefined && member.type === undefined && isReadAlone(member)
      if (isAlone && done.has(ref)) return
      const target = !isAlone || following.has(ref) ? undefined : definitionOf(ref, definitions)
      if (target === undefined) readers.push({ index, reader: undefined })
      else visit(target, index, new Set([...following, ref]))
      if (target !== undefined) done.add(ref)
      return
    }
    const union = nestedUnionMembers(member)
    if (union === undefined) {
      readers.push({ index, reader: constReaderOf(member) ?? typeReaderOf(member) })
      return
    }
    // A definition is read on its own as well, so only a union written in place is this one's.
    if (following.size === 0) nested.push({ node: member, start: readers.length })
    for (const each of union) visit(each, index, following)
  }
  for (const [index, member] of members.entries()) visit(member, index, new Set())
  return { readers, nested }
}

/** The value `reader` reads `text` as, or `undefined` when it does not take the text. */
function readText(reader: WireReader, text: string) {
  if (reader.reads === 'const') {
    return isReadAsConst(reader.kind, reader.value, text) ? { value: reader.value } : undefined
  }
  if (reader.reads === 'boolean') {
    return STRINGBOOL_PATTERN.test(text)
      ? { value: STRINGBOOL_TRUTHY_PATTERN.test(text) }
      : undefined
  }
  if (reader.reads === 'integer' || reader.reads === 'number') {
    const value = Number(text)
    const isRead =
      reader.reads === 'integer'
        ? INTEGER_WIRE_PATTERN.test(text) && Number.isSafeInteger(value)
        : NUMBER_WIRE_PATTERN.test(text) && Number.isFinite(value)
    return isRead ? { value } : undefined
  }
  return reader.reads === 'string' ? { value: text } : undefined
}

/**
 * The first of `earlier` that reads `text`, with the value it reads it as. `undefined` when
 * none does, or when a reader the walk can't work out comes first and may take it.
 */
function firstReaderOf(earlier: readonly (WireReader | undefined)[], text: string) {
  for (const reader of earlier) {
    if (reader === undefined) return undefined
    const read = readText(reader, text)
    if (read !== undefined) return { reader, value: read.value }
  }
  return undefined
}

/** Whether every text a `const` of `kind` holding `value` reads is one `reader` reads. */
function isEveryTextRead(reader: WireReader, kind: ConstWireKind, value: unknown) {
  if (reader.reads === 'const') return reader.kind === kind && reader.value === value
  if (reader.reads === 'string') return true
  if (reader.reads === 'boolean') return kind === 'boolean'
  return reader.reads === 'number' && (kind === 'number' || kind === 'integer')
}

/** A union member's value as a comment names it: a string quoted, apart from the number it spells. */
function spelledMember(value: unknown) {
  return typeof value === 'string' ? JSON.stringify(value) : String(value)
}

/** The earlier reader a text reaches, as a comment names it: a `const` by its value, a type by its kind. */
function spelledReader(reader: WireReader, value: unknown) {
  return reader.reads === 'const' ? `member ${spelledMember(value)}` : `${reader.reads} member`
}

/**
 * The comment lines for the `const` members of a union that no wire text reads as (#409):
 * every text such a member reads reaches an earlier reader with another value first, whatever
 * other members the union holds (#423). `readers` is the union's {@link unionWalk}.
 */
function hiddenConstMemberComments(readers: readonly UnionReader[]) {
  return readers.flatMap(({ reader }, position) => {
    if (reader?.reads !== 'const') return []
    const earlier = readers.slice(0, position).map((each) => each.reader)
    const { kind, value } = reader
    const { text, texts } = constWireTexts(kind, value)
    // The texts not listed are each taken by a reader that reads them all.
    const isHidden =
      texts === undefined
        ? earlier.some((other) => other !== undefined && isEveryTextRead(other, kind, value))
        : texts.every((each) => firstReaderOf(earlier, each) !== undefined)
    const by = firstReaderOf(earlier, text)
    return isHidden && by !== undefined && by.value !== value
      ? [
          `// ⚠️ union member ${spelledMember(value)} is never read from the wire: its text ${JSON.stringify(text)} reads as the earlier ${spelledReader(by.reader, by.value)}`,
        ]
      : []
  })
}

/**
 * The texts an earlier `const` reads, where an integer or number reader after it may find one
 * taken as another value: each one it lists, and "1" and "0", which a boolean reads.
 */
function constNumberTexts(earlier: readonly (WireReader | undefined)[]) {
  return earlier.flatMap((reader) => {
    if (reader?.reads !== 'const') return []
    const { text, texts } = constWireTexts(reader.kind, reader.value)
    return [text, ...(texts ?? []), ...(reader.kind === 'boolean' ? ['1', '0'] : [])]
  })
}

/**
 * The values `reader` reads from a text an earlier reader takes first as another value
 * (#409, #423), each spelled as that text. A number or boolean `const` has its own value,
 * whatever reader takes its text. A boolean or number type has a value whose text an earlier
 * `const` takes (a boolean `true` or `false`, an integer or number one spelled by a text
 * {@link constNumberTexts} lists); a type ahead of it that takes the text is left out (#423). A
 * string is the text it is read from, and a 64-bit integer's default is not written as a bigint
 * (#424), so they have none.
 */
function shadowedValues(reader: WireReader, earlier: readonly (WireReader | undefined)[]) {
  if (reader.reads === 'const') {
    const isValue =
      reader.kind === 'integer' || reader.kind === 'number' || reader.kind === 'boolean'
    const by = isValue
      ? firstReaderOf(earlier, constWireTexts(reader.kind, reader.value).text)
      : undefined
    return by !== undefined && by.value !== reader.value ? [reader.value] : []
  }
  const texts =
    reader.reads === 'boolean'
      ? ['true', 'false']
      : reader.reads === 'integer' || reader.reads === 'number'
        ? constNumberTexts(earlier)
        : []
  const values = texts.flatMap((text) => {
    const read = readText(reader, text)
    const by = firstReaderOf(earlier, text)
    // A default is spelled as `String()` of its value.
    const isSpelled = read !== undefined && String(read.value) === text
    return isSpelled && by?.reader.reads === 'const' && by.value !== read.value ? [read.value] : []
  })
  return [...new Set(values)]
}

/**
 * The members of a union that take a value as itself on top of their text (#409), each with
 * that value: one a reader of theirs reads from a text an earlier reader takes first as another
 * value ({@link shadowedValues}), whatever other members the union holds (#423). Valibot lets
 * the member take it, so a `default` given as the value arrives. A `$ref` member reads as what
 * `definitions` holds for it (#421).
 */
export function textShadowedMemberValues(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
) {
  const { readers } = unionWalk(members, definitions)
  const shadowed = readers.flatMap(({ index, reader }, position) => {
    const member = members[index]
    if (member === undefined || reader === undefined) return []
    const earlier = readers.slice(0, position).map((each) => each.reader)
    return shadowedValues(reader, earlier).map((value) => ({ member, value }))
  })
  return shadowed.filter(
    (each, position) =>
      shadowed.findIndex((other) => other.member === each.member && other.value === each.value) ===
      position,
  )
}

/**
 * Whether a wire node takes its text as it is, with nothing that reads it into another value:
 * a string, a `const` or `enum` of strings, or a `$ref` or combinator of such nodes. Any
 * other node may read the text through a transform, as may a definition `definitions` lacks
 * or a reference already being followed. ArkType asks this of a `$ref` union member, whose
 * alias does not show a morph the definition holds (#430).
 */
export function isWireTextNode(schema: JSONSchema, definitions?: SchemaDefinitions) {
  const isText = (node: JSONSchema, reading: ReadonlySet<string>): boolean => {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof node !== 'object' || node === null) return false
    const ref = node.$ref
    if (ref !== undefined) {
      const target = reading.has(ref) ? undefined : definitionOf(ref, definitions)
      return target !== undefined && isText(target, new Set([...reading, ref]))
    }
    const members = [...(node.allOf ?? []), ...(node.anyOf ?? []), ...(node.oneOf ?? [])]
    if (members.length > 0) return members.every((member) => isText(member, reading))
    if (node.const !== undefined) return typeof node.const === 'string'
    if (node.enum !== undefined) return node.enum.every((member) => typeof member === 'string')
    const types = normalizeTypes(node.type)
    return types.length === 1 && types[0] === 'string' && !isNullable(node)
  }
  return isText(schema, new Set())
}

/**
 * The member of a union a number or boolean `default` is for, when an earlier member reads the
 * default's text as another value (#435, #439): a boolean ahead of an integer reads `"1"` as
 * `true`, and a string ahead of anything reads every text as itself. The member is the first
 * one that reads the text as the default and takes the default as it is written. Valibot lets
 * it take the default as itself, as a `const` member does (#409), so the default given as the
 * value arrives. `undefined` when the text reaches the default's own member first, when no
 * member reads it as the default, or when a reader the walk can't work out may
 * take the text first.
 */
export function shadowedDefaultMember(
  members: readonly JSONSchema[],
  value: unknown,
  definitions: SchemaDefinitions | undefined,
) {
  if (typeof value !== 'number' && typeof value !== 'boolean') return undefined
  const text = String(value)
  const { readers } = unionWalk(members, definitions)
  const first = firstReaderOf(
    readers.map((each) => each.reader),
    text,
  )
  if (first === undefined || first.value === value) return undefined
  // A type member that checks more than its kind (a bound, a `multipleOf`, a 64-bit format)
  // has no reader the walk works out, but still reads a default it takes from that default's
  // text. `format: 'bigint'` is left out: its literal is not one a `const` can be spelled as.
  const isOwn = (member: JSONSchema, reader: WireReader | undefined) => {
    if (reader !== undefined) return readText(reader, text)?.value === value
    const [type, ...others] = normalizeTypes(member.type)
    const isOfKind =
      typeof value === 'boolean' ? type === 'boolean' : type === 'integer' || type === 'number'
    return (
      isOfKind && others.length === 0 && member.format !== 'bigint' && member['x-coerce'] !== false
    )
  }
  const own = readers.find(({ index, reader }) => {
    const member = members[index]
    return member !== undefined && isOwn(member, reader) && isTakenAsIs(member, value, definitions)
  })
  const member = own === undefined ? undefined : members[own.index]
  if (member === undefined) return undefined
  // A 64-bit member gives a bigint, so it takes the default as one, and so it is written (#424).
  const isBigint =
    typeof value === 'number' && defaultBigintFormat(member, value, definitions) !== undefined
  return { member, value, isBigint }
}

/**
 * Whether `schema` checks `value` against an enum that no wire text reads it as, or against a
 * union whose member reads it from a text an earlier member takes first (#409, #423): its own,
 * its `$ref` target's, or an `allOf` / `anyOf` / `oneOf` member's. A reference in `visited` was
 * walked already, or is being walked, and found nothing, so each definition is walked once and
 * a cycle ends there.
 */
function hasShadowedMember(
  schema: JSONSchema,
  value: number | boolean,
  definitions: SchemaDefinitions | undefined,
  visited: Set<string>,
): boolean {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof schema !== 'object' || schema === null) return false
  const ref = schema.$ref
  if (ref !== undefined) {
    if (visited.has(ref)) return false
    visited.add(ref)
    const target = definitionOf(ref, definitions)
    return target !== undefined && hasShadowedMember(target, value, definitions, visited)
  }
  const values = schema.enum?.filter((member) => member !== null) ?? []
  if (shadowedWireMembers(values).includes(value)) return true
  const isUnionMember = (members: readonly JSONSchema[] | undefined) =>
    members !== undefined &&
    textShadowedMemberValues(members, definitions).some((shadowed) => shadowed.value === value)
  if (isUnionMember(schema.anyOf) || isUnionMember(schema.oneOf)) return true
  return [...(schema.allOf ?? []), ...(schema.anyOf ?? []), ...(schema.oneOf ?? [])].some(
    (member) => hasShadowedMember(member, value, definitions, visited),
  )
}

/**
 * Whether a wire node's `default` is an enum member no wire text reads as (#292), or a value a
 * union member reads from a text an earlier member takes first (#409, #423): in the node's own
 * `enum` or union, its `$ref` target's or an `allOf` / `anyOf` / `oneOf` member's. Spelled as
 * its text, such a default would read as that other member, so it is given as the member.
 */
export function isShadowedWireDefault(schema: JSONSchema, definitions?: SchemaDefinitions) {
  const value = schema.default
  if (typeof value !== 'number' && typeof value !== 'boolean') return false
  // The node's own union lets the member the default is for take it as itself (#435).
  const isForShadowedMember = [schema.anyOf, schema.oneOf].some(
    (members) =>
      members !== undefined && shadowedDefaultMember(members, value, definitions) !== undefined,
  )
  return isForShadowedMember || hasShadowedMember(schema, value, definitions, new Set())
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
  // A node reached many times is read once for each value it is handed (#440).
  walk: ReturnType<typeof walkOnce<WireInput>>,
): WireInput {
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
  if (typeof schema !== 'object' || schema === null) return 'any'
  return walk.read(schema, value, () => readWireInput(schema, definitions, reading, value, walk))
}

/**
 * The schema that reads each position of an array, as the generators emit it: a tuple's by
 * its `prefixItems` and then an `unevaluatedItems` schema (its `items` is not read), and other
 * arrays' by `items` (a draft-04 list by its first). `all` is every reader there is.
 */
function arrayPositions(schema: JSONSchema) {
  const prefix = schema.prefixItems ?? []
  const rest =
    prefix.length === 0
      ? itemsSchemaOf(schema.items)
      : isSchemaObject(schema.unevaluatedItems)
        ? schema.unevaluatedItems
        : undefined
  const positionOf = (index: number) => (index < prefix.length ? prefix[index] : rest)
  return Object.assign(positionOf, { all: [...prefix, ...(rest === undefined ? [] : [rest])] })
}

function readWireInput(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string>,
  value: unknown,
  walk: ReturnType<typeof walkOnce<WireInput>>,
): WireInput {
  const read = (node: JSONSchema, input: unknown) =>
    nodeWireInput(node, definitions, reading, input, walk)
  const ref = schema.$ref
  if (ref !== undefined) {
    if (reading.has(ref)) walk.cut()
    const target = reading.has(ref) ? undefined : definitionOf(ref, definitions)
    return target === undefined
      ? 'any'
      : nodeWireInput(target, definitions, new Set([...reading, ref]), value, walk)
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
    const positionOf = arrayPositions(schema)
    // A known default's elements are each read by the position they land on.
    const elementInputs = Array.isArray(value)
      ? value.map((element: unknown, index) => {
          const position = positionOf(index)
          return position === undefined ? 'any' : read(position, element)
        })
      : positionOf.all.map((position) => read(position, undefined))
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
  const walk = walkOnce<WireInput>()
  return combinedWireInput(
    nodes.map((node) => nodeWireInput(node, definitions, new Set(), value, walk)),
  )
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
 * no wire text reads as, since a string member spells its text (#292), and one for each `const`
 * member of a union whose every text an earlier member reads first (#409), whatever other
 * members the union holds (#423), a `$ref` member read as what `options.definitions` holds for
 * it (#421). Zod, Valibot, ArkType and Effect write them, the targets that read a mixed enum's
 * text and try a union's members in order; an enum with `x-coerce: false` reads none.
 */
export function shadowedWireMemberComments(schema: JSONSchema, options: EmitOptions | undefined) {
  // The nodes of a parameter whose text is a JSON document read no wire text.
  if (!isStringWireLocation(withoutParameterSerialization(options).paramIn)) return []
  const comments = new Set<string>()
  // The nested unions an outer union reads in full, each counted once per place it covers: their
  // members are named as it reads them there. An object held in two places (a YAML anchor) is
  // still read on its own in the other one.
  const covered = new Map<unknown, number>()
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
    // A nested union comes right after the union that covers it, in the order the walk goes.
    const times = covered.get(node) ?? 0
    if (times > 0) covered.set(node, times - 1)
    // With `x-coerce: false` on the union itself, Zod reads a `oneOf` as an exclusive `z.xor`
    // and ArkType's union is unordered, so member order decides nothing there.
    const unions = times > 0 || node['x-coerce'] === false ? [] : [node.anyOf, node.oneOf]
    for (const members of unions) {
      if (!Array.isArray(members) || !members.every(isSchemaNode)) continue
      const { readers, nested } = unionWalk(members, options?.definitions)
      for (const comment of hiddenConstMemberComments(readers)) comments.add(comment)
      // A reader ahead that the walk can't work out may take a text before the nested union.
      for (const { node: union, start } of nested) {
        if (readers.slice(0, start).every(({ reader }) => reader !== undefined)) {
          covered.set(union, (covered.get(union) ?? 0) + 1)
        }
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

/** Whether a value is a number with no fraction. */
function isIntegerValue(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

/**
 * An expression that reads `param`, a JSON value, into the bigint a 64-bit mixed enum writes
 * its integer members as (#418): the number itself, and its digits where no string member
 * spells them, as the string wire reads them and as an all-number 64-bit enum takes both.
 * Anything else is read as itself. `undefined` when the enum is of one kind or has no
 * integer member, so there is nothing to read.
 */
export function mixedBigintRead(values: readonly unknown[], param: string) {
  const texts = mixedWireTexts(values)
  if (texts === undefined) return undefined
  const integers = values.filter(isIntegerValue)
  if (integers.length === 0) return undefined
  const fromText = mixedWireRead(
    texts.filter(([, value]) => isIntegerValue(value)),
    param,
    true,
  )
  return integers.reduceRight(
    (rest, value) => `${param}===${String(value)}?${bigintValueLiteral(value)}:${rest}`,
    fromText,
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

/** How the scalars of a default were spelled: as their text, as themselves, or both. */
type DefaultSpelling = { readonly value: unknown; readonly kinds: ReadonlySet<'text' | 'value'> }

/** A property `properties` names itself: never one it inherits (`constructor`, `toString`). */
function ownProperty(properties: JSONSchema['properties'], key: string) {
  return properties !== undefined && Object.hasOwn(properties, key) ? properties[key] : undefined
}

/** Whether a node is an array its items read: no primitive type shares its `type`. */
function isArrayNode(node: JSONSchema) {
  const types = normalizeTypes(node.type)
  return (
    types.includes('array') &&
    !WIRE_PRIMITIVE_ORDER.some((primitiveType) => types.includes(primitiveType))
  )
}

/** The readers there are among `readers`. */
function defined(readers: readonly (JSONSchema | undefined)[]) {
  return readers.filter((reader) => reader !== undefined)
}

/**
 * An array or object default as each scalar in it is spelled for the reader at its own place on
 * the string wire: an array's elements by position (#431) and an object's fields by property
 * (#413). A number or boolean is its text where that reader reads text, and itself where the
 * reader takes the value, or where the text would read as another member (#422). `nodes` all
 * read the default (an `allOf`'s members); a `$ref` is followed to what it names, an `allOf`
 * to its members, and nested arrays and objects are spelled the same way. `undefined` when a
 * union or a definition not at hand reads the default, so no place in it is known.
 */
export function wireContainerDefault(
  nodes: readonly JSONSchema[],
  value: unknown,
  definitions?: SchemaDefinitions,
): DefaultSpelling | undefined {
  const kinds = new Set<'text' | 'value'>()
  // The nodes that read one value together: each node, what it names and its `allOf` members.
  const flatten = (
    node: JSONSchema,
    reading: ReadonlySet<string>,
  ): readonly JSONSchema[] | undefined => {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof node !== 'object' || node === null) return []
    if (node.anyOf !== undefined || node.oneOf !== undefined) return undefined
    const ref = node.$ref
    const target =
      ref === undefined || reading.has(ref) ? undefined : definitionOf(ref, definitions)
    if (ref !== undefined && target === undefined) return undefined
    const followed = ref === undefined ? reading : new Set([...reading, ref])
    const held = [...(target === undefined ? [] : [target]), ...(node.allOf ?? [])].map((member) =>
      flatten(member, followed),
    )
    return held.includes(undefined) ? undefined : [node, ...held.flatMap((member) => member ?? [])]
  }
  const flattenAll = (readers: readonly JSONSchema[]) => {
    const flat = readers.map((reader) => flatten(reader, new Set()))
    return flat.includes(undefined) ? undefined : flat.flatMap((reader) => reader ?? [])
  }
  // `undefined` when what reads the value is not known: it is then left as it is written.
  const spell = (readers: readonly JSONSchema[], written: unknown): unknown => {
    if (typeof written === 'number' || typeof written === 'boolean') {
      const isText =
        wireInputOf(readers, definitions, written) === 'text' &&
        !readers.some((reader) => hasShadowedMember(reader, written, definitions, new Set()))
      kinds.add(isText ? 'text' : 'value')
      return isText ? String(written) : written
    }
    if (typeof written !== 'object' || written === null) return written
    const flat = flattenAll(readers)
    if (flat === undefined) return undefined
    if (Array.isArray(written)) {
      const arrays = flat.filter(isArrayNode).map(arrayPositions)
      return written.map((element: unknown, index) => {
        const spelled = spell(defined(arrays.map((positionOf) => positionOf(index))), element)
        return spelled === undefined ? element : spelled
      })
    }
    return Object.fromEntries(
      Object.entries(written).map(([key, field]: [string, unknown]) => {
        const named = defined(flat.map((node) => ownProperty(node.properties, key)))
        const rest = defined(
          flat.map((node) =>
            isSchemaObject(node.additionalProperties) ? node.additionalProperties : undefined,
          ),
        )
        const spelled = spell(named.length > 0 ? named : rest, field)
        return [key, spelled === undefined ? field : spelled]
      }),
    )
  }
  const spelled = spell(nodes, value)
  return spelled === undefined ? undefined : { value: spelled, kinds }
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
