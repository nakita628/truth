import { NUMERIC_KEYWORDS, STRING_KEYWORDS } from '../constants/index.js'
import {
  hasCombinator,
  hasNumericKeyword,
  hasStringKeyword,
  isDefaultOnlyMember,
  isNullTypeMember,
  isPlainObject,
  isPrimitive,
  isShapelessMember,
  isObjectPrototypeProperty,
} from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes } from '../utils/index.js'
import { declaredBy, transformsValues } from './additional-beside.js'
import { bigintDivisor, bigintLiteral } from './bigint.js'
import { definitionOf } from './default.js'
import { fractionalMultipleOfTest } from './multiple-of.js'
import { decidingKeywords } from './not.js'
import { regexConstructor } from './regex.js'
import { isWithinTypes } from './sanitize.js'
import type { SchemaDefinitions } from './schema.js'
import { TYPED_KEYWORDS } from './untyped.js'

/** The keywords of an `allOf` member that give the value a type, or read it into one. */
const TYPED_MEMBER_KEYS: ReadonlySet<string> = new Set([
  'type',
  '$ref',
  'properties',
  'additionalProperties',
  'const',
  'enum',
])

/**
 * Whether an `allOf` member says nothing of the value's type: it checks the value (keywords, a
 * check of an object or a list, a `not`, a condition) or describes it, and a target writes it on
 * any value. A combinator does so when each of its members does. An extension other than a
 * message, such as code a host writes or a brand, may give it a type, and keeps it out. In an
 * intersection with a member that gives a type, such a member is typed `unknown`: TypeScript reads
 * `T & any` as `any` (#847).
 */
export function isTypelessMember(member: JSONSchema): boolean {
  return Object.entries(member).every(([key, value]) => {
    if (key === 'anyOf' || key === 'oneOf' || key === 'allOf') {
      const members: unknown = value
      return (
        Array.isArray(members) &&
        members.every((item: unknown) => isPlainObject(item) && isTypelessMember(item))
      )
    }
    return !TYPED_MEMBER_KEYS.has(key) && (!key.startsWith('x-') || key.endsWith('-message'))
  })
}

/**
 * An `allOf` member that only carries keywords (`{ minimum: 5 }`, `{ maxLength: 10 }`).
 *
 * It has no type of its own. The keywords still apply to the composed value — a number
 * must meet `minimum`, a string must meet `maxLength` — so dropping the member drops
 * constraints that JSON Schema keeps.
 */

const KEYWORD_ONLY_KEYS = new Set<string>([
  ...NUMERIC_KEYWORDS,
  ...STRING_KEYWORDS,
  'x-error-message',
  'x-minimum-message',
  'x-maximum-message',
  'x-exclusiveMinimum-message',
  'x-exclusiveMaximum-message',
  'x-multipleOf-message',
  'x-minLength-message',
  'x-maxLength-message',
  'x-pattern-message',
  'title',
  'description',
  '$comment',
  'examples',
  'example',
  'deprecated',
  'readOnly',
  'writeOnly',
])

const CONDITION_KEYS: ReadonlySet<string> = new Set([
  'not',
  'if',
  'then',
  'else',
  'x-not-message',
  'x-if-message',
  'x-then-message',
  'x-else-message',
])

/** Whether every key of `schema` is a numeric or string keyword, its message, or an annotation. */
export function isKeywordOnlyMember(schema: JSONSchema) {
  const keys = Object.keys(schema)
  if (keys.length === 0) return false
  if (!keys.every((key) => KEYWORD_ONLY_KEYS.has(key))) return false
  return hasNumericKeyword(schema) || hasStringKeyword(schema)
}

/** The keywords of a number and a string. */
const NUMBER_AND_STRING_KEYWORDS: ReadonlySet<string> = new Set([
  ...NUMERIC_KEYWORDS,
  ...STRING_KEYWORDS,
])

/**
 * The keywords of a number and a string written beside a `oneOf` or an `anyOf`, with the
 * messages they report, as a keyword-only member: `{ maximum: 5 }` of `{ anyOf: [...],
 * maximum: 5 }`. `undefined` where the node holds no such pair.
 *
 * On the string wire a node is read as it is written (see `typeBesideUnion`), so these keywords
 * were left out of it, and `"9"` passed `maximum: 5` (#845). Every keyword of a node applies to
 * the value, so the caller checks them on the value the union reads from the text, as the
 * members of an `allOf` check it there.
 *
 * The first member that reads the text gives that value, as it does for a `not` beside the
 * union (#724): `{ anyOf: [{ type: 'integer' }, { type: 'string' }], maximum: 5 }` reads `"9"` as
 * the integer 9 and refuses it. Were each member to check the keywords, a member of type
 * `string` would take every text the others refuse, and no keyword would refuse any.
 */
export function keywordsBesideUnion(schema: JSONSchema): JSONSchema | undefined {
  if (schema.oneOf === undefined && schema.anyOf === undefined) return undefined
  const keywords: JSONSchema = Object.fromEntries(
    Object.entries(schema).filter(([key]) => {
      const keyword = /^x-(.+)-message$/u.exec(key)?.[1] ?? key
      return keyword === 'error' || NUMBER_AND_STRING_KEYWORDS.has(keyword)
    }),
  )
  return isKeywordOnlyMember(keywords) ? keywords : undefined
}

/**
 * `param` is a multiple of `multipleOf` (positive, finite). A number takes an exact
 * remainder against an integer step; against a fractional one its quotient is held to a
 * relative tolerance of 4 ULP, as Zod's `multipleOf` reads it, so `0.3` is a multiple of
 * `0.1` though `0.3 % 0.1` is not `0`. A bigint is read exactly against
 * {@link bigintDivisor}, whose multiples a bigint shares with the step's (#186).
 */
function multipleOfCondition(param: string, multipleOf: number) {
  const number = Number.isInteger(multipleOf)
    ? `${param} % ${multipleOf} === 0`
    : fractionalMultipleOfTest(param, multipleOf)
  const divisor = bigintDivisor(multipleOf)
  if (divisor === undefined) return number
  return `(typeof ${param} === 'bigint' ? ${param} % ${bigintLiteral(divisor)} === 0n : ${number})`
}

/** One check of a keyword-only member: the predicate and the message it reports. */
export type ConstraintCheck = { readonly predicate: string; readonly message: string | undefined }

/** One keyword of a keyword-only member: its check, with the bound, step or pattern it holds. */
export type KeywordCheck = ConstraintCheck & {
  readonly keyword: keyof typeof KEYWORD_TYPES
  readonly value: number | string
}

/** The keywords a keyword-only member is checked by, and the type each applies to. */
const KEYWORD_TYPES = {
  minimum: 'number',
  exclusiveMinimum: 'number',
  maximum: 'number',
  exclusiveMaximum: 'number',
  multipleOf: 'number',
  minLength: 'string',
  maxLength: 'string',
  pattern: 'string',
} as const

/**
 * The check of each keyword of a keyword-only member, in the order they are reported. An
 * exclusive bound in either spelling is `exclusiveMinimum` / `exclusiveMaximum`.
 *
 * A number that fails `minimum` is rejected; a string is not a number, so `minimum` does
 * not apply to it. `param` is the value name the caller already uses.
 */
export function keywordChecks(schema: JSONSchema, param: string): readonly KeywordCheck[] {
  const errorMessage = schema['x-error-message']
  // A numeric keyword reads a bigint too (an int64 the composed schema decodes): JavaScript
  // compares a bigint with a number as values.
  const check = (
    keyword: keyof typeof KEYWORD_TYPES,
    value: number | string,
    condition: string,
    message: string | undefined,
  ) => ({
    keyword,
    value,
    predicate:
      KEYWORD_TYPES[keyword] === 'number'
        ? `(typeof ${param} !== 'number' && typeof ${param} !== 'bigint' || ${condition})`
        : `(typeof ${param} !== 'string' || ${condition})`,
    message: message ?? errorMessage,
  })
  const checks: KeywordCheck[] = []
  // Draft-04 spells an exclusive bound as `minimum` plus a boolean `exclusiveMinimum`; its
  // message is the exclusive keyword's, else the one written on the number's keyword.
  if (typeof schema.minimum === 'number') {
    checks.push(
      schema.exclusiveMinimum === true
        ? check(
            'exclusiveMinimum',
            schema.minimum,
            `${param} > ${schema.minimum}`,
            schema['x-exclusiveMinimum-message'] ?? schema['x-minimum-message'],
          )
        : check(
            'minimum',
            schema.minimum,
            `${param} >= ${schema.minimum}`,
            schema['x-minimum-message'],
          ),
    )
  }
  if (typeof schema.exclusiveMinimum === 'number') {
    checks.push(
      check(
        'exclusiveMinimum',
        schema.exclusiveMinimum,
        `${param} > ${schema.exclusiveMinimum}`,
        schema['x-exclusiveMinimum-message'],
      ),
    )
  }
  if (typeof schema.maximum === 'number') {
    checks.push(
      schema.exclusiveMaximum === true
        ? check(
            'exclusiveMaximum',
            schema.maximum,
            `${param} < ${schema.maximum}`,
            schema['x-exclusiveMaximum-message'] ?? schema['x-maximum-message'],
          )
        : check(
            'maximum',
            schema.maximum,
            `${param} <= ${schema.maximum}`,
            schema['x-maximum-message'],
          ),
    )
  }
  if (typeof schema.exclusiveMaximum === 'number') {
    checks.push(
      check(
        'exclusiveMaximum',
        schema.exclusiveMaximum,
        `${param} < ${schema.exclusiveMaximum}`,
        schema['x-exclusiveMaximum-message'],
      ),
    )
  }
  // A negative step has the multiples of its absolute value; 0 or a non-finite step is no
  // constraint a value can meet or fail.
  if (
    typeof schema.multipleOf === 'number' &&
    Number.isFinite(schema.multipleOf) &&
    schema.multipleOf !== 0
  ) {
    checks.push(
      check(
        'multipleOf',
        Math.abs(schema.multipleOf),
        multipleOfCondition(param, Math.abs(schema.multipleOf)),
        schema['x-multipleOf-message'],
      ),
    )
  }
  if (typeof schema.minLength === 'number') {
    checks.push(
      check(
        'minLength',
        schema.minLength,
        `globalThis.Array.from(${param}).length >= ${schema.minLength}`,
        schema['x-minLength-message'],
      ),
    )
  }
  if (typeof schema.maxLength === 'number') {
    checks.push(
      check(
        'maxLength',
        schema.maxLength,
        `globalThis.Array.from(${param}).length <= ${schema.maxLength}`,
        schema['x-maxLength-message'],
      ),
    )
  }
  if (typeof schema.pattern === 'string') {
    checks.push(
      check(
        'pattern',
        schema.pattern,
        `${regexConstructor(schema.pattern)}.test(${param})`,
        schema['x-pattern-message'],
      ),
    )
  }
  return checks
}

/**
 * The checks that keep a keyword-only member's constraints without forcing a type: one for
 * each message its keywords report (their own, else `x-error-message`), so a value that
 * breaks `maximum` reports `x-maximum-message` (#145), and one that breaks two keywords
 * reporting the same message reports it once.
 *
 * A number that fails `minimum` is rejected; a string is not a number, so `minimum` does
 * not apply to it. `param` is the value name the caller already uses. A member with no
 * check this can express gives one that always holds.
 */
export function constraintChecks(schema: JSONSchema, param: string): readonly ConstraintCheck[] {
  const checks = keywordChecks(schema, param)
  if (checks.length === 0) return [{ predicate: 'true', message: schema['x-error-message'] }]
  const messages = [...new Set(checks.map((item) => item.message))]
  return messages.map((message) => ({
    predicate: checks
      .filter((item) => item.message === message)
      .map((item) => item.predicate)
      .join(' && '),
    message,
  }))
}

type Bound = { readonly value: number; readonly exclusive: boolean }

/**
 * Fold keyword-only `allOf` members into a sibling whose type they constrain.
 *
 * `{ type: 'integer' }` beside `{ minimum: 5 }` is one integer of at least 5. A keyword
 * with no such sibling stays keyword-only, so the caller emits a type-guarded check. On
 * the string wire a leftover is given the type its keywords imply, and one coercion
 * reads the text. `holdsBigint` names a member a target reads as a bigint: a plain
 * `integer` member beside it is read as its keywords (see {@link besideBigint}). `isDropping`
 * says that the target checks a merged object without the keys it does not declare.
 */
export function foldAllOfMembers(
  written: readonly JSONSchema[],
  isWire: boolean,
  holdsBigint?: (member: JSONSchema) => boolean,
  definitions?: SchemaDefinitions,
  isDropping = false,
) {
  const applied = withoutVacuous(written, definitions)
  const parted = isWire ? applied.flatMap(withoutNesting).flatMap(partCondition) : applied
  const members = holdsBigint === undefined ? parted : besideBigint(parted, holdsBigint)
  let numericAt = -1
  let stringAt = -1
  for (const [index, member] of members.entries()) {
    if (numericAt === -1 && isNumericHost(member)) numericAt = index
    if (stringAt === -1 && isStringHost(member)) stringAt = index
  }
  const next = [...members]
  const numericLeftovers: JSONSchema[] = []
  const stringLeftovers: JSONSchema[] = []
  const drop = new Set<number>()
  for (const [index, member] of members.entries()) {
    if (!isKeywordOnlyMember(member)) continue
    drop.add(index)
    const numeric = numericPart(member)
    const text = stringPart(member)
    if (numeric !== undefined) {
      const host = numericAt === -1 ? undefined : next[numericAt]
      const absorbed = host === undefined ? undefined : tryAbsorbNumeric(host, numeric)
      if (host !== undefined && absorbed !== undefined) next[numericAt] = absorbed
      else numericLeftovers.push(numeric)
    }
    if (text !== undefined) {
      const host = stringAt === -1 ? undefined : next[stringAt]
      const absorbed = host === undefined ? undefined : tryAbsorbString(host, text)
      if (host !== undefined && absorbed !== undefined) next[stringAt] = absorbed
      else stringLeftovers.push(text)
    }
  }
  const kept: JSONSchema[] = []
  for (const [index, member] of next.entries()) {
    if (!drop.has(index)) kept.push(member)
  }
  const folded = [
    ...kept,
    ...collapse(numericLeftovers, 'number', isWire),
    ...collapse(stringLeftovers, 'string', isWire),
  ]
  const valued =
    isWire || (holdsBigint !== undefined && folded.some(holdsBigint))
      ? withValues(folded, definitions)
      : folded
  return isWire ? onReader(valued, definitions) : onSentValue(valued, definitions, isDropping)
}

/** The keywords of a list, a string or a number in a member that names no type, by that type. */
function untypedKeywordOf(key: string) {
  const keyword = /^x-(.+)-message$/u.exec(key)?.[1] ?? key
  return Object.entries(TYPED_KEYWORDS).find(([, keywords]) =>
    keywords.some((item) => item === keyword),
  )?.[0]
}

/** Whether an `allOf` member only checks a value: a `const`, an `enum` or keywords with no type. */
function isCheckMember(member: JSONSchema) {
  const keywords = decidingKeywords(member)
  return (
    keywords.length > 0 &&
    keywords.every(
      (key) => key === 'const' || key === 'enum' || untypedKeywordOf(key) !== undefined,
    )
  )
}

/** The keywords that check a value of any type, or the keys of an object, and give nothing. */
const OBJECT_CHECKS: ReadonlySet<string> = new Set([
  'type',
  'required',
  'minProperties',
  'maxProperties',
  'dependentRequired',
  'dependentSchemas',
  'patternProperties',
  'propertyNames',
  'if',
  'then',
  'else',
  'not',
])

/**
 * Whether an `allOf` member beside an object only checks the value: {@link isCheckMember}, the
 * keywords of an object that declare no property, a condition, or a union of such members. Zod
 * and Valibot gave the object back as it was sent, which does not merge with one whose `int64`
 * property is read as a bigint (#800).
 */
function isObjectCheck(
  member: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  seen: readonly string[] = [],
): boolean {
  if (isCheckMember(member)) return true
  const { $ref } = member
  if ($ref !== undefined) {
    const definition = seen.includes($ref) ? undefined : definitionOf($ref, definitions)
    const isAlone = decidingKeywords(member).every((key) => key === '$ref')
    return (
      isAlone && definition !== undefined && isObjectCheck(definition, definitions, [...seen, $ref])
    )
  }
  if (member.type !== undefined && member.type !== 'object') return false
  const keywords = decidingKeywords(member)
  return (
    keywords.some((key) => key !== 'type') &&
    keywords.every((key) => {
      if (key !== 'anyOf' && key !== 'oneOf' && key !== 'allOf') return OBJECT_CHECKS.has(key)
      return member[key]?.every((item) => isObjectCheck(item, definitions, seen)) === true
    })
  )
}

/**
 * The members without the keywords that hold no value the others take: a `minItems` beside a
 * member of type `string` lets every string through (Validation 2020-12 §6.4).
 */
function withoutVacuous(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
): readonly JSONSchema[] {
  const types = members.flatMap((member) => {
    const { type, nullable } = resolved(member, definitions) ?? {}
    // `date` and `bigint` are types of the libraries, whose values JSON writes as another type.
    const list = type === undefined ? [] : normalizeTypes(type)
    if (list.length === 0 || list.some((item) => item === 'date' || item === 'bigint')) return []
    return [nullable === true ? [...list, 'null'] : list]
  })
  if (types.length === 0) return members
  // A value of a type the others do not take leaves no value at all: ArkType does not load such
  // an intersection.
  const isMet = (member: JSONSchema) => {
    if (!isValueMember(member)) return true
    const values = member.enum ?? (member.const === undefined ? [] : [member.const])
    return values.some((value) =>
      types.every((list) => isWithinTypes({ enum: [value] }, list, definitions)),
    )
  }
  if (!members.every(isMet)) return [{ not: {} }]
  const isVacuous = (key: string) => {
    const kind = untypedKeywordOf(key)
    return (
      kind !== undefined &&
      types.some(
        (list) => !list.some((type) => type === kind || (type === 'integer' && kind === 'number')),
      )
    )
  }
  return members.flatMap((member) => {
    if (!isCheckMember(member) || !Object.keys(member).some(isVacuous)) return [member]
    const held: JSONSchema = Object.fromEntries(
      Object.entries(member).filter(([key]) => !isVacuous(key)),
    )
    return decidingKeywords(held).length === 0 ? [] : [held]
  })
}

/**
 * The members with the ones that only check a value read as a `not` of their `not` beside the
 * others, where one of the others gives another value than it was sent, a bigint or a default
 * say, or drops a key the member reads (`isDropping`). A `not` beside a combinator is checked on what was sent (#723), and a member that gives
 * the value as it was sent cannot be merged with one that does not. A number that is read as a
 * bigint is checked by its own reader.
 */
function onSentValue(
  members: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
  isDropping: boolean,
) {
  const isObject = members
    .flatMap(withoutNesting)
    .some((member) => resolved(member, definitions)?.properties !== undefined)
  const isCheck = (member: JSONSchema) =>
    isObject ? isObjectCheck(member, definitions) : isCheckMember(member)
  const checks = members.filter(isCheck)
  const readers = members.filter((member) => !isCheck(member))
  const isScalar = readers.every((reader) => {
    const type = resolved(reader, definitions)?.type
    return type === 'integer' || type === 'number'
  })
  if (checks.length === 0 || isScalar) return members
  const isKept =
    !isDropping ||
    !isObject ||
    checks.every((check) => readsDeclaredKeys(check, readers, definitions))
  if (isKept && !transformsValues(readers, definitions)) return members
  const kept = undeclaredKeys(checks, readers, definitions)
  const keeper: JSONSchema = {
    type: 'object',
    properties: Object.fromEntries(kept.map((key) => [key, {}])),
  }
  const allOf = kept.length === 0 ? readers : [...readers, keeper]
  return [checks.map(asCondition).reduce(withCondition, { allOf })]
}

/**
 * Whether `check` reads the same from the object the readers give back as from the one that was
 * sent: it is a `required` of keys they declare, or one of them may keep the other keys.
 */
function readsDeclaredKeys(
  check: JSONSchema,
  readers: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
) {
  const declared = readers.map((reader) => declaredBy(reader, definitions, new Set()))
  if (!declared.every((entries) => entries !== undefined)) return true
  const names = new Set(declared.flat().map(([name]) => name))
  return asksOnly(check, names)
}

/** Whether a check looks at an object for keys among `names` alone, inside a condition too. */
function asksOnly(check: JSONSchema, names: ReadonlySet<string>): boolean {
  return decidingKeywords(check).every((key) => {
    if (key === 'type') return true
    if (key === 'required') return check.required?.every((name) => names.has(name)) === true
    if (key === 'allOf' || key === 'anyOf' || key === 'oneOf') {
      return check[key]?.every((item) => asksOnly(item, names)) === true
    }
    if (key !== 'if' && key !== 'then' && key !== 'else' && key !== 'not') return false
    const inner = check[key]
    return typeof inner === 'object' && asksOnly(inner, names)
  })
}

/**
 * The keys the checks ask for that none of the readers declares, and so would leave out of the
 * object they give back (#816). None where a reader may keep a key it does not declare,
 * nor a name every object inherits, which TypeBox finds on an object that does not have it.
 */
function undeclaredKeys(
  checks: readonly JSONSchema[],
  readers: readonly JSONSchema[],
  definitions: SchemaDefinitions | undefined,
): readonly string[] {
  const declared = readers.map((reader) => declaredBy(reader, definitions, new Set()))
  if (!declared.every((entries) => entries !== undefined)) return []
  const names = new Set(declared.flat().map(([name]) => name))
  const asked = checks.flatMap((check) => askedKeys(check, definitions, []))
  return [...new Set(asked)].filter((key) => !names.has(key) && !isObjectPrototypeProperty(key))
}

/** The keys a member asks an object for, in its `required` or its `dependentRequired`. */
function askedKeys(
  member: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  seen: readonly string[],
): readonly string[] {
  const { $ref } = member
  const definition =
    $ref === undefined || seen.includes($ref) ? undefined : definitionOf($ref, definitions)
  const inner = [
    ...(member.allOf ?? []),
    ...(member.anyOf ?? []),
    ...(member.oneOf ?? []),
    ...Object.values(member.dependentSchemas ?? {}),
    ...[definition, member.then, member.else].filter((item) => typeof item === 'object'),
  ]
  const reading = $ref === undefined ? seen : [...seen, $ref]
  return [
    ...(member.required ?? []),
    ...Object.values(member.dependentRequired ?? {}).flat(),
    ...inner.flatMap((item) => askedKeys(item, definitions, reading)),
  ]
}

/** A member that checks a value as a condition: the `not` of its `not`, with its message. */
function asCondition(member: JSONSchema): JSONSchema {
  const message = Object.entries(member).find(([key]) => /^x-.+-message$/u.test(key))?.[1]
  const not = { not: member }
  return typeof message === 'string' ? { not, 'x-not-message': message } : { not }
}

/** Whether an `allOf` member is a `const` or an `enum` of scalars with nothing but annotations. */
function isValueMember(member: JSONSchema) {
  const [keyword, ...others] = decidingKeywords(member)
  if (others.length > 0) return false
  if (keyword === 'const') return isPrimitive(member.const)
  return keyword === 'enum' && member.enum?.every(isPrimitive) === true
}

/** `member` with the definition its `$ref` names in place of the `$ref`, however many follow. */
function resolved(
  member: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  seen: readonly string[] = [],
): JSONSchema | undefined {
  const { $ref, ...beside } = member
  if ($ref === undefined) return member
  const definition = seen.includes($ref) ? undefined : definitionOf($ref, definitions)
  return definition === undefined
    ? undefined
    : resolved({ ...definition, ...beside }, definitions, [...seen, $ref])
}

/**
 * The members with a `const` or an `enum` that is a member of its own put on the member that
 * reads a number or a boolean. That member gives a bigint, or the value of a text, and the value
 * member compared what was sent, so the two never met (#739). Beside other keywords the value is
 * a condition, as a node with a `const` is read by its `const` alone.
 */
function withValues(members: readonly JSONSchema[], definitions: SchemaDefinitions | undefined) {
  const values = members.filter(isValueMember)
  if (values.length === 0) return members
  const readers = members.filter((member) => !isValueMember(member))
  const targets = readers.map((reader) => resolved(reader, definitions))
  const at = targets.findIndex((target) =>
    ['integer', 'number', 'boolean'].some((type) => target?.type === type),
  )
  const host = targets[at]
  if (host === undefined) return members
  const [first] = values
  // A value of another type is refused by the condition, where the node would take it.
  const isPlain =
    decidingKeywords(host).every((key) => key === 'type' || key === 'format') &&
    first !== undefined &&
    isWithinTypes(first, normalizeTypes(host.type), definitions)
  const conditions = values.slice(isPlain ? 1 : 0).map(asCondition)
  const held = conditions.reduce(withCondition, isPlain ? { ...host, ...first } : host)
  return readers.map((reader, index) => (index === at ? held : reader))
}

/** Whether an `allOf` member is a `not` or a conditional with nothing but annotations beside it. */
function isConditionMember(member: JSONSchema) {
  return (
    (member.not !== undefined || member.if !== undefined) &&
    !isKeywordOnlyMember(member) &&
    Object.keys(member).every((key) => CONDITION_KEYS.has(key) || KEYWORD_ONLY_KEYS.has(key)) &&
    !hasNumericKeyword(member) &&
    !hasStringKeyword(member)
  )
}

/**
 * The members of a member that is an `allOf` and nothing else, which hold beside the others. One
 * that gives the nested node a default or `null` stays, as the caller reads those off its own.
 */
function withoutNesting(member: JSONSchema): readonly JSONSchema[] {
  const { allOf, ...rest } = member
  if (allOf === undefined || allOf.length === 0 || Object.keys(rest).length > 0) return [member]
  if (allOf.some((item) => isDefaultOnlyMember(item) || isNullTypeMember(item))) return [member]
  const members = allOf.filter((item) => !isShapelessMember(item)).flatMap(withoutNesting)
  return members.length === 0 ? [member] : members
}

/** The keywords and the condition of a member with no type as two members, the first foldable. */
function partCondition(member: JSONSchema): readonly JSONSchema[] {
  const entries = Object.entries(member)
  const keywords: JSONSchema = Object.fromEntries(
    entries.filter(([key]) => !CONDITION_KEYS.has(key)),
  )
  const condition: JSONSchema = Object.fromEntries(
    entries.filter(([key]) => CONDITION_KEYS.has(key)),
  )
  return isKeywordOnlyMember(keywords) && isConditionMember(condition)
    ? [keywords, condition]
    : [member]
}

/** `host` with the condition of an `allOf` member beside its own. */
function withCondition(host: JSONSchema, member: JSONSchema): JSONSchema {
  const { not, if: condition, then: consequent, else: alternative } = member
  // An `if` is read on a node with a type; elsewhere it is what no value may do: meet the
  // condition and not `then`, or neither the condition nor `else`.
  const isRead = host.type !== undefined && host.if === undefined
  const refused: readonly JSONSchema[] = [
    ...(not === undefined ? [] : [not]),
    ...(isRead || condition === undefined || consequent === undefined
      ? []
      : [{ allOf: [condition, { not: consequent }] }]),
    ...(isRead || condition === undefined || alternative === undefined
      ? []
      : [{ not: { anyOf: [condition, alternative] } }]),
  ]
  const nots = [...(host.not === undefined ? [] : [host.not]), ...refused]
  const [only] = nots
  const message = [
    host['x-not-message'],
    member['x-not-message'],
    ...(isRead ? [] : [member['x-then-message'], member['x-if-message'], member['x-else-message']]),
  ].find(isMessage)
  return {
    ...host,
    ...(isRead &&
      condition !== undefined &&
      Object.fromEntries(
        Object.entries(member).filter(
          ([key]) => CONDITION_KEYS.has(key) && key !== 'not' && key !== 'x-not-message',
        ),
      )),
    ...(only !== undefined && { not: nots.length === 1 ? only : { anyOf: nots } }),
    ...(message !== undefined && { 'x-not-message': message }),
  }
}

/**
 * The members of a parameter's `allOf`, with a `not` or a conditional that is a member of its
 * own put on the member that reads the text. All members hold for one value, and a member with
 * no type read the text itself, so it compared or passed on another value (#762). A `$ref` is
 * read as its definition, with what stands beside it. The members as they are where no member reads the text, and where
 * several are objects, as none of them reads every key the condition may name.
 */
function onReader(members: readonly JSONSchema[], definitions: SchemaDefinitions | undefined) {
  const conditions = members.filter(isConditionMember)
  if (conditions.length === 0) return members
  const readers = members.filter((member) => !isConditionMember(member))
  const targets = readers.map((reader) => {
    const { $ref, ...beside } = reader
    const definition = $ref === undefined ? {} : definitionOf($ref, definitions)
    const target = definition === undefined ? undefined : { ...definition, ...beside }
    return target !== undefined && (target.type !== undefined || hasCombinator(target))
      ? target
      : undefined
  })
  const at = targets.findIndex((target) => target !== undefined)
  const host = targets[at]
  if (host === undefined) return members
  const isObject = normalizeTypes(host.type).includes('object')
  if (readers.length > 1 && isObject) return members
  const held = conditions.reduce(withCondition, host)
  const { not, 'x-not-message': message, ...open } = held
  // An object drops the keys it does not declare ahead of a `not`, and keeps them for an `if`.
  // No object is `null`, so what meets that `if` is refused.
  const read: JSONSchema =
    isObject && not !== undefined && open.if === undefined
      ? {
          ...open,
          if: not,
          // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
          then: { type: 'null' },
          ...(message !== undefined && { 'x-then-message': message }),
        }
      : held
  return readers.map((reader, index) => (index === at ? read : reader))
}

/**
 * The members beside a 64-bit one, with a plain `integer` member read as its keywords.
 *
 * `allOf: [{ type: 'integer', format: 'int64' }, { type: 'integer', minimum: 0 }]` names one
 * integer twice. Emitted member by member it is a bigint schema intersected with a number
 * schema, which no value meets (#402). The second member's `type` states nothing the first
 * does not, so its keywords are read as a keyword-only member's are: folded into the
 * 64-bit member, or checked against the bigint beside a `$ref`. A member left with no
 * keyword is left out.
 */
function besideBigint(
  members: readonly JSONSchema[],
  holdsBigint: (member: JSONSchema) => boolean,
) {
  const hostAt = members.findIndex(holdsBigint)
  if (hostAt === -1) return members
  return members.flatMap((member, index) => {
    if (index === hostAt || !isPlainIntegerMember(member)) return [member]
    const { type: _type, ...keywords } = member
    return hasNumericKeyword(keywords) ? [keywords] : []
  })
}

/** Whether an `allOf` member is `type: 'integer'` with nothing but keywords and annotations. */
export function isPlainIntegerMember(member: JSONSchema) {
  if (member.type !== 'integer') return false
  return Object.keys(member).every((key) => key === 'type' || KEYWORD_ONLY_KEYS.has(key))
}

function isNumericHost(schema: JSONSchema) {
  if (schema.type !== 'number' && schema.type !== 'integer') return false
  if (schema.$ref !== undefined || hasCombinator(schema)) return false
  if (schema.properties !== undefined || schema.enum !== undefined || 'const' in schema) {
    return false
  }
  return true
}

function isStringHost(schema: JSONSchema) {
  if (schema.type !== 'string') return false
  if (schema.$ref !== undefined || hasCombinator(schema)) return false
  if (schema.properties !== undefined || schema.enum !== undefined || 'const' in schema) {
    return false
  }
  return true
}

/** A message a generator reports: a non-empty string, as the generators read `''` as none. */
function isMessage(value: unknown): value is string {
  return typeof value === 'string' && value !== ''
}

type MessageKeyword =
  | 'minimum'
  | 'maximum'
  | 'exclusiveMinimum'
  | 'exclusiveMaximum'
  | 'multipleOf'
  | 'minLength'
  | 'maxLength'
  | 'pattern'

/**
 * The message a member's keyword reports: its own `x-<keyword>-message`, or else the
 * member's `x-error-message`, which covers every check the member adds once it is folded
 * into a host or merged with other leftovers.
 */
function keywordMessage(schema: JSONSchema, keyword: MessageKeyword) {
  const message = [schema[`x-${keyword}-message`], schema['x-error-message']].find(isMessage)
  return message === undefined ? {} : { [`x-${keyword}-message`]: message }
}

function numericPart(schema: JSONSchema) {
  if (!hasNumericKeyword(schema)) return undefined
  return {
    ...(schema.minimum !== undefined
      ? { minimum: schema.minimum, ...keywordMessage(schema, 'minimum') }
      : {}),
    ...(schema.maximum !== undefined
      ? { maximum: schema.maximum, ...keywordMessage(schema, 'maximum') }
      : {}),
    ...(schema.exclusiveMinimum !== undefined
      ? {
          exclusiveMinimum: schema.exclusiveMinimum,
          ...keywordMessage(schema, 'exclusiveMinimum'),
        }
      : {}),
    ...(schema.exclusiveMaximum !== undefined
      ? {
          exclusiveMaximum: schema.exclusiveMaximum,
          ...keywordMessage(schema, 'exclusiveMaximum'),
        }
      : {}),
    ...(schema.multipleOf !== undefined
      ? { multipleOf: schema.multipleOf, ...keywordMessage(schema, 'multipleOf') }
      : {}),
  }
}

function stringPart(schema: JSONSchema) {
  if (!hasStringKeyword(schema)) return undefined
  return {
    ...(schema.minLength !== undefined
      ? { minLength: schema.minLength, ...keywordMessage(schema, 'minLength') }
      : {}),
    ...(schema.maxLength !== undefined
      ? { maxLength: schema.maxLength, ...keywordMessage(schema, 'maxLength') }
      : {}),
    ...(schema.pattern !== undefined
      ? { pattern: schema.pattern, ...keywordMessage(schema, 'pattern') }
      : {}),
  }
}

function tryAbsorbNumeric(host: JSONSchema, extra: JSONSchema) {
  if (!canAbsorbMultipleOf(host, extra)) return undefined
  return absorbMultipleOf(absorbUpper(absorbLower(host, extra), extra), extra)
}

function tryAbsorbString(host: JSONSchema, extra: JSONSchema) {
  if (
    typeof extra.pattern === 'string' &&
    typeof host.pattern === 'string' &&
    extra.pattern !== host.pattern
  ) {
    return undefined
  }
  return absorbString(host, extra)
}

function canAbsorbMultipleOf(host: JSONSchema, extra: JSONSchema) {
  if (typeof extra.multipleOf !== 'number' || typeof host.multipleOf !== 'number') return true
  if (host.multipleOf === extra.multipleOf) return true
  return leastCommonMultiple(host.multipleOf, extra.multipleOf) !== undefined
}

/**
 * The host with the member's lower bound when it is the stricter. On an equal bound the
 * host keeps its own, and takes the member's message when it has none of its own.
 */
function absorbLower(host: JSONSchema, extra: JSONSchema) {
  const extraBound = lowerBound(extra)
  if (extraBound === undefined) return host
  const hostBound = lowerBound(host)
  const extraMessage = boundMessage(extra, extraBound, 'lower')
  if (hostBound !== undefined && !isStricter(extraBound, hostBound, 'lower')) {
    return isSameBound(hostBound, extraBound) &&
      !hasOwnBoundMessage(host, hostBound, 'lower') &&
      extraMessage !== undefined
      ? withLower(host, hostBound, extraMessage)
      : host
  }
  return withLower(host, extraBound, extraMessage)
}

/** {@link absorbLower} for the upper bound. */
function absorbUpper(host: JSONSchema, extra: JSONSchema) {
  const extraBound = upperBound(extra)
  if (extraBound === undefined) return host
  const hostBound = upperBound(host)
  const extraMessage = boundMessage(extra, extraBound, 'upper')
  if (hostBound !== undefined && !isStricter(extraBound, hostBound, 'upper')) {
    return isSameBound(hostBound, extraBound) &&
      !hasOwnBoundMessage(host, hostBound, 'upper') &&
      extraMessage !== undefined
      ? withUpper(host, hostBound, extraMessage)
      : host
  }
  return withUpper(host, extraBound, extraMessage)
}

/**
 * Whether the host reports its own message for `bound`: the exact keyword's. Its
 * `x-error-message` does not count, since not every generator's bound check reads it.
 */
function hasOwnBoundMessage(host: JSONSchema, bound: Bound, direction: 'lower' | 'upper') {
  const keyword =
    direction === 'lower'
      ? bound.exclusive
        ? 'x-exclusiveMinimum-message'
        : 'x-minimum-message'
      : bound.exclusive
        ? 'x-exclusiveMaximum-message'
        : 'x-maximum-message'
  return isMessage(host[keyword])
}

function isSameBound(left: Bound, right: Bound) {
  return left.value === right.value && left.exclusive === right.exclusive
}

/** The member's message for `keyword` when the host has an equal value but no message. */
function equalValueMessage(host: JSONSchema, extra: JSONSchema, keyword: MessageKeyword) {
  const key = `x-${keyword}-message` as const
  const message = extra[key]
  return !isMessage(host[key]) && isMessage(message) ? { [key]: message } : {}
}

function absorbMultipleOf(host: JSONSchema, extra: JSONSchema) {
  if (typeof extra.multipleOf !== 'number') return host
  if (typeof host.multipleOf !== 'number') {
    return {
      ...host,
      multipleOf: extra.multipleOf,
      ...(extra['x-multipleOf-message'] !== undefined
        ? { 'x-multipleOf-message': extra['x-multipleOf-message'] }
        : {}),
    }
  }
  if (host.multipleOf === extra.multipleOf) {
    return { ...host, ...equalValueMessage(host, extra, 'multipleOf') }
  }
  const multiple = leastCommonMultiple(host.multipleOf, extra.multipleOf)
  if (multiple === undefined) return host
  // The combined divisor keeps a message only when both sides report the same one.
  const { 'x-multipleOf-message': message, ...rest } = host
  return message !== undefined && message === extra['x-multipleOf-message']
    ? { ...rest, multipleOf: multiple, 'x-multipleOf-message': message }
    : { ...rest, multipleOf: multiple }
}

function absorbString(host: JSONSchema, extra: JSONSchema) {
  let next = host
  if (typeof extra.minLength === 'number') {
    if (next.minLength === undefined || extra.minLength > next.minLength) {
      // The host's message described its looser length, so only the member's is kept.
      const { 'x-minLength-message': _stale, ...rest } = next
      next = {
        ...rest,
        minLength: extra.minLength,
        ...(extra['x-minLength-message'] !== undefined
          ? { 'x-minLength-message': extra['x-minLength-message'] }
          : {}),
      }
    } else if (extra.minLength === next.minLength) {
      next = { ...next, ...equalValueMessage(next, extra, 'minLength') }
    }
  }
  if (typeof extra.maxLength === 'number') {
    if (next.maxLength === undefined || extra.maxLength < next.maxLength) {
      const { 'x-maxLength-message': _stale, ...rest } = next
      next = {
        ...rest,
        maxLength: extra.maxLength,
        ...(extra['x-maxLength-message'] !== undefined
          ? { 'x-maxLength-message': extra['x-maxLength-message'] }
          : {}),
      }
    } else if (extra.maxLength === next.maxLength) {
      next = { ...next, ...equalValueMessage(next, extra, 'maxLength') }
    }
  }
  if (typeof extra.pattern === 'string') {
    if (next.pattern === undefined) {
      next = {
        ...next,
        pattern: extra.pattern,
        ...(extra['x-pattern-message'] !== undefined
          ? { 'x-pattern-message': extra['x-pattern-message'] }
          : {}),
      }
    } else if (extra.pattern === next.pattern) {
      next = { ...next, ...equalValueMessage(next, extra, 'pattern') }
    }
  }
  return next
}

/** Every `x-*-message` a part carries, as one comparable string. */
function messagesOf(schema: JSONSchema) {
  return JSON.stringify(
    Object.entries(schema)
      .filter(([key]) => key.startsWith('x-') && key.endsWith('-message'))
      .toSorted(([left], [right]) => left.localeCompare(right)),
  )
}

function collapse(parts: readonly JSONSchema[], kind: 'number' | 'string', isWire: boolean) {
  const groups: JSONSchema[] = []
  for (const part of parts) {
    const last = groups.at(-1)
    // Leftovers are checked once per message they report, so parts reporting different
    // messages stay apart.
    const absorbed =
      last === undefined || messagesOf(last) !== messagesOf(part)
        ? undefined
        : kind === 'number'
          ? tryAbsorbNumeric(last, part)
          : tryAbsorbString(last, part)
    if (last === undefined || absorbed === undefined) {
      groups.push(isWire ? { ...part, type: kind } : part)
      continue
    }
    groups[groups.length - 1] = absorbed
  }
  return groups
}

/**
 * The stricter of a node's two bounds in one direction: a 2020-12 numeric `exclusiveMinimum`
 * (`exclusiveMaximum`) is a bound of its own beside `minimum` (`maximum`), and both hold.
 */
function strictest(
  inclusive: Bound | undefined,
  exclusive: Bound | undefined,
  direction: 'lower' | 'upper',
) {
  if (inclusive === undefined) return exclusive
  if (exclusive === undefined) return inclusive
  return isStricter(inclusive, exclusive, direction) ? inclusive : exclusive
}

function lowerBound(schema: JSONSchema) {
  return strictest(
    typeof schema.minimum === 'number'
      ? { value: schema.minimum, exclusive: schema.exclusiveMinimum === true }
      : undefined,
    typeof schema.exclusiveMinimum === 'number'
      ? { value: schema.exclusiveMinimum, exclusive: true }
      : undefined,
    'lower',
  )
}

function upperBound(schema: JSONSchema) {
  return strictest(
    typeof schema.maximum === 'number'
      ? { value: schema.maximum, exclusive: schema.exclusiveMaximum === true }
      : undefined,
    typeof schema.exclusiveMaximum === 'number'
      ? { value: schema.exclusiveMaximum, exclusive: true }
      : undefined,
    'upper',
  )
}

function isStricter(next: Bound, current: Bound, direction: 'lower' | 'upper') {
  if (next.value !== current.value) {
    return direction === 'lower' ? next.value > current.value : next.value < current.value
  }
  return next.exclusive && !current.exclusive
}

/**
 * The message of the keyword that gives `bound`, or else of the other keyword in the same
 * direction: a member with both bounds keeps its message whichever bound is the stricter.
 */
function boundMessage(schema: JSONSchema, bound: Bound, direction: 'lower' | 'upper') {
  const [inclusive, exclusive] =
    direction === 'lower'
      ? [schema['x-minimum-message'], schema['x-exclusiveMinimum-message']]
      : [schema['x-maximum-message'], schema['x-exclusiveMaximum-message']]
  return bound.exclusive ? (exclusive ?? inclusive) : (inclusive ?? exclusive)
}

function dropLower(schema: JSONSchema) {
  const {
    minimum: _minimum,
    exclusiveMinimum: _exclusiveMinimum,
    'x-minimum-message': _minimumMessage,
    'x-exclusiveMinimum-message': _exclusiveMinimumMessage,
    ...rest
  } = schema
  return rest
}

function dropUpper(schema: JSONSchema) {
  const {
    maximum: _maximum,
    exclusiveMaximum: _exclusiveMaximum,
    'x-maximum-message': _maximumMessage,
    'x-exclusiveMaximum-message': _exclusiveMaximumMessage,
    ...rest
  } = schema
  return rest
}

function withLower(schema: JSONSchema, bound: Bound, message: string | undefined) {
  const base = dropLower(schema)
  if (bound.exclusive) {
    return {
      ...base,
      exclusiveMinimum: bound.value,
      ...(message !== undefined ? { 'x-exclusiveMinimum-message': message } : {}),
    }
  }
  return {
    ...base,
    minimum: bound.value,
    ...(message !== undefined ? { 'x-minimum-message': message } : {}),
  }
}

function withUpper(schema: JSONSchema, bound: Bound, message: string | undefined) {
  const base = dropUpper(schema)
  if (bound.exclusive) {
    return {
      ...base,
      exclusiveMaximum: bound.value,
      ...(message !== undefined ? { 'x-exclusiveMaximum-message': message } : {}),
    }
  }
  return {
    ...base,
    maximum: bound.value,
    ...(message !== undefined ? { 'x-maximum-message': message } : {}),
  }
}

function leastCommonMultiple(left: number, right: number) {
  if (!Number.isSafeInteger(left) || !Number.isSafeInteger(right) || left === 0 || right === 0) {
    return undefined
  }
  const divisor = greatestCommonDivisor(Math.abs(left), Math.abs(right))
  const multiple = (Math.abs(left) / divisor) * Math.abs(right)
  if (!Number.isSafeInteger(multiple)) return undefined
  return multiple
}

function greatestCommonDivisor(left: number, right: number) {
  let a = left
  let b = right
  while (b !== 0) {
    const next = a % b
    a = b
    b = next
  }
  return a
}
