import { isPlainObject } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { isBigintDigits, isPatternMatch, walkOnce, normalizeTypes } from '../utils/index.js'
import {
  coerceDefault,
  definitionOf,
  bigintDigits,
  firstSchemaOf,
  isDefaultSchemaList,
  isDefaultSchemaObject,
  keptMemberIndex,
  readsBigintDigits,
} from './default.js'
import type { DefaultSchema } from './default.js'

/**
 * A schema whose `multipleOf` may be a bigint: a divisor above 2^53 that a number literal
 * cannot hold exactly.
 */
export type BigintSchema = Omit<JSONSchema, 'multipleOf'> & {
  readonly multipleOf?: number | bigint
}

/**
 * Digits for a bigint past 2^53 (#312) as the literal of a node of `format`, written from
 * their canonical form (`9223372036854775807n`, or `globalThis.BigInt("...")` for
 * `format: bigint`).
 * `undefined` for any other value or format, or for digits outside an `int64` / `uint64`
 * range.
 */
export function bigintDigitsLiteral(format: string | undefined, value: unknown) {
  if (!isBigintDigits(value) || Number.isSafeInteger(Number(value))) return undefined
  if (format !== 'int64' && format !== 'uint64' && format !== 'bigint') return undefined
  const digits = bigintDigits(format, value)
  if (typeof digits !== 'string') return undefined
  return format === 'bigint' ? `globalThis.BigInt(${JSON.stringify(digits)})` : `${digits}n`
}

/**
 * Whether digits written for `node` are its bigint (#312): an `integer` with no `number` or
 * `string` type beside it and no `enum` / `const`, which would keep the digits as text. The
 * node is read as {@link coerceDefault} reads it: a `$ref` as its definition, a union through
 * a member that reads the digits (the one `coerceDefault` keeps them through), and an `allOf`
 * with no type of its own through its members, one of which reads the digits and none of
 * which reads them otherwise (`{ minimum: 0 }` reads nothing).
 */
export function isBigintDigitsReader(
  node: DefaultSchema,
  definitions?: { readonly [name: string]: DefaultSchema },
) {
  return readsBigintDigits(node, definitions) === true
}

/**
 * Whether a default `coerceDefault` kept as the digits of a bigint (#312) has no bigint
 * spelling on `node` (an `allOf` member reads them as text or a number), so it is dropped
 * rather than written as text. The digits are written in the format of the member that read
 * them, which also checked their range: `uint64` in a `oneOf` of an `int64` and a `uint64`.
 */
export function isUnwritableDigits(
  result: { readonly value: unknown; readonly digits?: string } | undefined,
  node: DefaultSchema,
  definitions?: { readonly [name: string]: DefaultSchema },
) {
  return (
    result?.digits !== undefined &&
    (!isBigintDigitsReader(node, definitions) ||
      bigintDigitsLiteral(result.digits, result.value) === undefined)
  )
}

/** A bigint literal, `5n`, spelled in digits however the number prints. */
export function bigintLiteral(n: number | bigint) {
  return `${BigInt(n)}n`
}

/**
 * A schema value (a `default`, an `enum` member) as the literal of a bigint schema: `1e21`
 * is `1000000000000000000000n`, not `1e+21n`, which does not parse. A fractional or
 * non-finite number is no bigint (`BigInt(1.5)` throws) and stays a number literal, which
 * no bigint equals.
 */
export function bigintValueLiteral(n: number) {
  return Number.isInteger(n) ? bigintLiteral(n) : String(n)
}

/**
 * A `globalThis.BigInt(5)` call, the spelling `format: bigint` has always used. A divisor a number
 * cannot hold exactly is written as a literal, `12345678901234567n`, which keeps every digit.
 */
export function bigintCall(n: number | bigint) {
  return typeof n === 'bigint' ? `${n}n` : `globalThis.BigInt(${n})`
}

/**
 * A bigint check takes an integer, but a schema's bound can be fractional: `BigInt(0.5)`
 * throws a `RangeError` and `0.5n` does not parse. A fractional bound is rounded to the
 * integer that admits the same bigints: an inclusive minimum and an exclusive maximum
 * round up, an inclusive maximum and an exclusive minimum round down. A non-finite bound
 * (a YAML `.inf`) is left out; `sanitizeSchema` drops it before the generator anyway.
 */
function bigintBound(value: number | undefined, round: 'ceil' | 'floor') {
  return value !== undefined && Number.isFinite(value) ? Math[round](value) : undefined
}

/**
 * The positive integer divisor a bigint `multipleOf` check can use. An integer is taken as
 * it is (`BigInt(value)` is exact for any integer a number holds), and a negative one by its
 * absolute value, which has the same multiples. A bigint `x` is a multiple of `p / q` (in
 * lowest terms) exactly when it is a multiple of `p`, so a fraction reduces to its
 * numerator: 2.5 is 5/2 and becomes `5`. The fraction is read from the number's shortest
 * decimal spelling. Zero or a non-finite divisor has no such integer and is left out (a
 * bigint `% 0n` throws). A reduced divisor a number cannot hold exactly stays a bigint.
 */
export function bigintDivisor(value: unknown) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value === 0) return undefined
  const magnitude = Math.abs(value)
  if (Number.isInteger(magnitude)) return magnitude
  // A fraction is spelled `0.25` or, below 1e-6, `2.5e-7`.
  const match = /^(\d+)(?:\.(\d+))?(?:e-(\d+))?$/.exec(String(magnitude))
  if (!match) return undefined
  const [, whole = '', fraction = '', exponent = '0'] = match
  const scale = fraction.length + Number(exponent)
  const numerator = BigInt(whole + fraction)
  let [a, b] = [numerator, 10n ** BigInt(scale)]
  while (b !== 0n) [a, b] = [b, a % b]
  const divisor = numerator / a
  return BigInt(Number(divisor)) === divisor ? Number(divisor) : divisor
}

/**
 * The schema with its bounds and `multipleOf` made integers a bigint check can take: see
 * {@link bigintBound} and {@link bigintDivisor}. A bound or divisor that has no such
 * integer is left out, together with the draft-04 boolean or the message that belongs to it.
 */
export function bigintBounds(schema: JSONSchema): BigintSchema {
  const {
    minimum,
    maximum,
    exclusiveMinimum,
    exclusiveMaximum,
    multipleOf,
    'x-multipleOf-message': multipleOfMessage,
    ...rest
  } = schema
  // Draft-04 spells an exclusive bound as `minimum` plus a boolean `exclusiveMinimum`.
  const isExclusiveMin = exclusiveMinimum === true
  const isExclusiveMax = exclusiveMaximum === true
  const min = bigintBound(minimum, isExclusiveMin ? 'floor' : 'ceil')
  const max = bigintBound(maximum, isExclusiveMax ? 'ceil' : 'floor')
  const exMin =
    typeof exclusiveMinimum === 'number'
      ? bigintBound(exclusiveMinimum, 'floor')
      : min !== undefined
        ? exclusiveMinimum
        : undefined
  const exMax =
    typeof exclusiveMaximum === 'number'
      ? bigintBound(exclusiveMaximum, 'ceil')
      : max !== undefined
        ? exclusiveMaximum
        : undefined
  const divisor = bigintDivisor(multipleOf)
  return {
    ...rest,
    ...(min !== undefined && { minimum: min }),
    ...(max !== undefined && { maximum: max }),
    ...(exMin !== undefined && { exclusiveMinimum: exMin }),
    ...(exMax !== undefined && { exclusiveMaximum: exMax }),
    ...(divisor !== undefined && { multipleOf: divisor }),
    ...(divisor !== undefined &&
      multipleOfMessage !== undefined && { 'x-multipleOf-message': multipleOfMessage }),
  }
}

/**
 * Whether a bigint-format node is emitted as bigints. An `enum` or `const` is spelled with
 * bigint literals for `int64` / `uint64` and with number literals for `format: bigint`;
 * any other node is a bigint schema only as an `integer` whose `type` names no `number` (a `number` with the format is a plain number schema).
 */
export function isBigintSchema(node: DefaultSchema) {
  if (node.enum !== undefined || node.const !== undefined) return node.format !== 'bigint'
  const types = node.type === undefined ? [] : [node.type].flat()
  // `number` takes every integer, so `['integer', 'number']` is emitted as a plain number
  // schema and its default is a number too (#401). A `string` beside `integer` keeps the
  // bigint member in a union, so that default stays a bigint.
  return types.includes('integer') && !types.includes('number')
}

/**
 * Whether a default can be written for a node of the given bigint format: a fraction has
 * no bigint spelling, and `BigInt(1.5)` would throw as the generated module loads.
 */
export function isWritableBigintDefault(value: unknown, format: string | undefined) {
  return typeof value !== 'number' || format === undefined || Number.isInteger(value)
}

/**
 * The bigint `format` (`int64`, `uint64` or `bigint`) a node's values have: its own, or the
 * one on the definition its `$ref` names, on an `allOf` member or on every non-null member
 * of a union (the first one's), so a `default` beside a
 * `$ref` is written as the bigint the target holds. `holdsBigint` narrows which nodes count,
 * for a target that spells some of them (an `enum`) with numbers. A reference already being
 * read ends the search, as a cycle does.
 */
export function bigintFormatOf(
  schema: DefaultSchema,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
  holdsBigint: (node: DefaultSchema) => boolean = () => true,
) {
  const walk = walkOnce<string | undefined>()
  function search(node: DefaultSchema, reading: ReadonlySet<string>): string | undefined {
    return walk.read(node, undefined, () => searchNode(node, reading))
  }
  function searchNode(node: DefaultSchema, reading: ReadonlySet<string>): string | undefined {
    const { format } = node
    if ((format === 'int64' || format === 'uint64' || format === 'bigint') && holdsBigint(node)) {
      return format
    }
    if (node.$ref !== undefined && reading.has(node.$ref)) walk.cut()
    if (node.$ref !== undefined && !reading.has(node.$ref)) {
      const target = definitionOf(node.$ref, definitions)
      const found =
        target === undefined ? undefined : search(target, new Set([...reading, node.$ref]))
      if (found !== undefined) return found
    }
    for (const member of node.allOf ?? []) {
      const found = search(member, reading)
      if (found !== undefined) return found
    }
    // A union is a bigint when every member but `null` is one: the nullable
    // `anyOf: [{ $ref }, { type: 'null' }]` of OpenAPI 3.1.
    const members = (node.anyOf ?? node.oneOf ?? []).filter((member) => member.type !== 'null')
    const [first, ...rest] = members.map((member) => search(member, reading))
    return first !== undefined && rest.every((found) => found !== undefined) ? first : undefined
  }
  return search(schema, new Set())
}

/**
 * The bigint `format` a number `default` of `schema` is written with: the node's own
 * ({@link bigintFormatOf}), or, in a union that also holds other kinds of member, the one of
 * the member the default is for (#424): the first that takes it as it is written, as a union
 * reads it. `anyOf: [{ const: '1' }, { const: 1, format: 'int64' }]` gives a bigint for `1`, so
 * its default is `1n`, not a number the union never gives. A `$ref` is followed to what it
 * names and an `allOf` to its members.
 */
export function defaultBigintFormat(
  schema: DefaultSchema,
  value: unknown,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
) {
  const search = (node: DefaultSchema, reading: ReadonlySet<string>): string | undefined => {
    const whole = bigintFormatOf(node, definitions, isBigintSchema)
    if (whole !== undefined) return whole
    const ref = node.$ref
    const target =
      ref === undefined || reading.has(ref) ? undefined : definitionOf(ref, definitions)
    const followed = ref === undefined ? reading : new Set([...reading, ref])
    for (const held of [...(target === undefined ? [] : [target]), ...(node.allOf ?? [])]) {
      const found = search(held, followed)
      if (found !== undefined) return found
    }
    const taker = (node.anyOf ?? node.oneOf ?? []).find((member) => {
      const read = coerceDefault(member, value, definitions)
      return read.keep && read.value === value
    })
    return taker === undefined ? undefined : search(taker, followed)
  }
  return typeof value === 'number' ? search(schema, new Set()) : undefined
}

/**
 * Whether a node read from text is decoded with `BigInt`: an `int64`, `uint64` or `bigint`
 * integer whose `type` names no `string` or `number`, which a generator reads first.
 */
export function isBigintWire(schema: JSONSchema) {
  const { format } = schema
  const types = normalizeTypes(schema.type)
  return (
    (format === 'int64' || format === 'uint64' || format === 'bigint') &&
    types.includes('integer') &&
    !types.includes('string') &&
    !types.includes('number')
  )
}

/**
 * A value as the text a {@link isBigintWire} node reads: an integer in digits (`1e21` is
 * `1000000000000000000000`, not `1e+21`), digit text as written, which keeps a value a
 * number cannot hold, and anything else as `String` spells it.
 */
export function bigintWireText(value: unknown) {
  if (typeof value === 'number' && Number.isInteger(value)) return String(BigInt(value))
  return String(value)
}

/**
 * A default written with bigint literals wherever a 64-bit integer node holds one of its
 * numbers (`[4n]`, `{"id":4n}`): `literal` spells every other value. The value is walked as
 * {@link coerceDefault} reads it: a `$ref` through its definition, a union through the
 * member that keeps the value, an `allOf` through its members, a tuple's rest through
 * `unevaluatedItems`, a draft-04 `items` list as its first schema, and an object through
 * its properties, patterns and `additionalProperties`. `undefined` when no number is a
 * bigint (the caller writes the value as it is), and `null` when one is a fraction, which
 * no bigint spells, so the default is dropped (#265).
 */
export function bigintDefaultLiteral(
  schema: DefaultSchema,
  value: unknown,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
  literal: (value: unknown) => string,
): string | null | undefined {
  /** A part of the default as written, with whether it holds a bigint, or a dropped one. */
  type Written = { readonly text: string; readonly bigint: boolean; readonly dropped: boolean }
  const plain = (item: unknown): Written => ({ text: literal(item), bigint: false, dropped: false })
  const joined = (parts: readonly Written[], text: string): Written => ({
    text,
    bigint: parts.some((part) => part.bigint),
    dropped: parts.some((part) => part.dropped),
  })
  /** `node` with its `$ref`s followed, or `undefined` past a reference already being read. */
  const resolve = (
    node: DefaultSchema,
    reading: ReadonlySet<string>,
  ): DefaultSchema | undefined => {
    if (node.$ref === undefined) return node
    const target = reading.has(node.$ref) ? undefined : definitionOf(node.$ref, definitions)
    if (target === undefined) return undefined
    const { $ref, ...beside } = node
    return resolve({ ...target, ...beside }, new Set([...reading, $ref]))
  }
  /** The schemas that read an object: `node`, its `allOf` members and the union member taking it. */
  const readersOf = (
    node: DefaultSchema,
    item: unknown,
    reading: ReadonlySet<string>,
  ): readonly DefaultSchema[] => {
    const read = resolve(node, reading)
    if (read === undefined) return []
    const next = node.$ref === undefined ? reading : new Set([...reading, node.$ref])
    const union = read.oneOf ?? read.anyOf ?? []
    const results = union.map((member) => coerceDefault(member, item, definitions))
    const taker = union[keptMemberIndex(results, item)]
    return [
      read,
      ...[...(read.allOf ?? []), ...(taker === undefined ? [] : [taker])].flatMap((member) =>
        readersOf(member, item, next),
      ),
    ]
  }
  function write(
    node: DefaultSchema | undefined,
    item: unknown,
    reading: ReadonlySet<string>,
  ): Written {
    if (node === undefined) return plain(item)
    if (node.$ref !== undefined) {
      const target = reading.has(node.$ref) ? undefined : definitionOf(node.$ref, definitions)
      if (target === undefined) return plain(item)
      const { $ref, ...beside } = node
      return write({ ...target, ...beside }, item, new Set([...reading, $ref]))
    }
    const members = node.oneOf ?? node.anyOf
    if (members !== undefined && members.length > 0) {
      // The member `coerceDefault` reads the item through: one that keeps it as it is, else
      // one that kept the digits of a bigint (#312), else the first that keeps it.
      const results = members.map((member) => coerceDefault(member, item, definitions))
      return write(members[keptMemberIndex(results, item)], item, reading)
    }
    // Digits `coerceDefault` kept for a bigint past 2^53 are written from the string (#312).
    if (isBigintDigits(item) && isBigintDigitsReader(node, definitions)) {
      const text = bigintDigitsLiteral(bigintFormatOf(node, definitions, isBigintSchema), item)
      if (text !== undefined) return { text, bigint: true, dropped: false }
    }
    if (typeof item === 'number') {
      const format = bigintFormatOf(node, definitions, isBigintSchema)
      if (format === undefined) return plain(item)
      return {
        text: format === 'bigint' ? `globalThis.BigInt(${item})` : bigintValueLiteral(item),
        bigint: true,
        // A fraction has no bigint spelling, so the default is dropped.
        dropped: !Number.isInteger(item),
      }
    }
    // Every shaped `allOf` member reads the value, as `coerceDefault` reads them all.
    const shaped = normalizeTypes(node.type).length === 0 ? (node.allOf ?? []) : []
    const holders = [node, ...shaped]
      .map((candidate) => resolve(candidate, reading))
      .filter((candidate) => candidate !== undefined)
    if (Array.isArray(item)) {
      const sources = holders.filter(
        (holder) => holder.items !== undefined || holder.prefixItems !== undefined,
      )
      if (sources.length === 0) return plain(item)
      const parts = item.map((element, index) =>
        firstBigint(
          sources.flatMap((holder) => elementSchema(holder, index) ?? []),
          element,
        ),
      )
      return joined(parts, `[${parts.map((part) => part.text).join(',')}]`)
    }
    if (isPlainObject(item)) {
      const sources = readersOf(node, item, reading).filter(
        (holder) =>
          holder.properties !== undefined ||
          holder.patternProperties !== undefined ||
          typeof holder.additionalProperties === 'object',
      )
      if (sources.length === 0) return plain(item)
      const keys = Object.keys(item)
      const parts = Object.values(item).map((element, index) =>
        firstBigint(
          sources.flatMap((holder) => propertySchema(holder, keys[index] ?? '') ?? []),
          element,
        ),
      )
      // A `__proto__` key is computed, so it stays an own key of the object literal.
      const text = parts.map((part, index) => {
        const key = keys[index] ?? ''
        return `${key === '__proto__' ? '["__proto__"]' : JSON.stringify(key)}:${part.text}`
      })
      return joined(parts, `{${text.join(',')}}`)
    }
    return plain(item)
  }
  /**
   * The first of `candidates` that writes `item` with a bigint in it, else the plain literal.
   * The walk moves into the value here, so a reference read above may be read again: a
   * recursive schema reaches its nested elements, and the finite value ends the walk.
   */
  function firstBigint(candidates: readonly DefaultSchema[], item: unknown): Written {
    for (const candidate of candidates) {
      const written = write(candidate, item, new Set())
      if (written.bigint) return written
    }
    return plain(item)
  }
  // A scalar default is the callers' own (a number, `BigInt(...)`); this writes containers.
  if (!Array.isArray(value) && !isPlainObject(value)) return undefined
  const written = write(schema, value, new Set())
  if (!written.bigint) return undefined
  return written.dropped ? null : written.text
}

/** The schema an array's element at `index` is held to, as {@link coerceDefault} reads it. */
function elementSchema(schema: DefaultSchema, index: number): DefaultSchema | undefined {
  const prefix = schema.prefixItems ?? []
  if (prefix.length === 0) {
    const { items } = schema
    if (isDefaultSchemaList(items)) return firstSchemaOf(items)
    return isDefaultSchemaObject(items) ? items : undefined
  }
  const position = index < prefix.length ? prefix[index] : schema.unevaluatedItems
  return typeof position === 'object' ? position : undefined
}

/** The schema an object's `key` is held to: its property, a pattern, else the rest. */
function propertySchema(schema: DefaultSchema, key: string): DefaultSchema | undefined {
  if (schema.properties !== undefined && Object.hasOwn(schema.properties, key)) {
    return schema.properties[key]
  }
  const pattern = Object.entries(schema.patternProperties ?? {}).find(
    ([source, patternSchema]) => typeof patternSchema === 'object' && isPatternMatch(source, key),
  )
  if (pattern !== undefined && typeof pattern[1] === 'object') return pattern[1]
  return typeof schema.additionalProperties === 'object' ? schema.additionalProperties : undefined
}
