import { NUMBER_RANGES } from '../constants/index.js'
import { isPlainObject } from '../guard/index.js'
import {
  integerDigits,
  isPatternMatch,
  normalizeTypes,
  ownValue,
  walkOnce,
} from '../utils/index.js'
import { definitionRef } from './definition-ref.js'

/** The keywords of a schema node {@link coerceDefault} reads a `default` against. */
export type DefaultSchema = {
  readonly $ref?: string
  readonly type?: string | readonly string[]
  readonly format?: string
  readonly nullable?: boolean
  readonly enum?: readonly unknown[]
  readonly const?: unknown
  readonly items?: DefaultSchema | readonly DefaultSchema[] | boolean
  readonly prefixItems?: readonly (DefaultSchema | boolean)[]
  readonly unevaluatedItems?: DefaultSchema | boolean
  readonly properties?: { readonly [key: string]: DefaultSchema }
  readonly required?: readonly string[]
  readonly additionalProperties?: boolean | DefaultSchema
  readonly patternProperties?: { readonly [pattern: string]: DefaultSchema | boolean }
  readonly unevaluatedProperties?: boolean | object
  readonly allOf?: readonly DefaultSchema[]
  readonly oneOf?: readonly DefaultSchema[]
  readonly anyOf?: readonly DefaultSchema[]
}

/**
 * `digits` marks the digits of a bigint past 2^53 kept from an integer read (#312) with the
 * format of that read (`int64`, `uint64` or `bigint`), which the writers spell as a bigint
 * literal of that format.
 */
type DefaultResult = { readonly keep: boolean; readonly value: unknown; readonly digits?: string }

/**
 * Of the results the members of a union read a default as, the index of the one the union
 * keeps: a member that keeps the value as written, else one that kept the digits of a bigint
 * (#312) rather than round them, else the first that keeps it; `-1` when none does.
 */
export function keptMemberIndex(results: readonly DefaultResult[], value: unknown) {
  const asWritten = results.findIndex(
    (result) => result.keep && result.value === value && result.digits === undefined,
  )
  if (asWritten !== -1) return asWritten
  const digits = results.findIndex((result) => result.keep && result.digits !== undefined)
  return digits === -1 ? results.findIndex((result) => result.keep) : digits
}

/**
 * Reconcile a schema's `default` value with the type the schema actually emits
 * so the generated `.default(...)` stays assignable. The default is kept only
 * when it is a value of the schema, read the way a document usually writes it:
 *
 * - `null` is kept only on a nullable schema (or one whose `enum` lists it).
 * - an `enum` / `const` takes only what it lists.
 * - text that spells a value of the schema's type is read as that value: `'true'`
 *   for a boolean, `'7'` for a number or an integer; a number or a boolean for a
 *   string is written as text. Any other scalar of the wrong type is dropped
 *   (`'null'` for an integer, `'strict'` with the quotes for an enum).
 * - an array keeps its items when every one is a value of its position: a
 *   `prefixItems` schema, then `items` (`items: false` takes no more). A draft-04
 *   `items` list reads every item by its first schema, as the generators emit it.
 * - an object default needs every `required` key, and reads each declared key by
 *   its property. An undeclared key is read by the `patternProperties` it matches,
 *   else by an `additionalProperties` schema, and kept as written when the emitted
 *   object has an index signature for it (`additionalProperties: true`,
 *   `unevaluatedProperties`); otherwise it is dropped.
 * - a `$ref`, or an `allOf` the node has no type of its own beside, is read as
 *   the definition it names when `definitions` has it; a `oneOf` / `anyOf` keeps
 *   the default when a member takes it, whatever `type` sits beside it.
 * - a node with nothing to check against (no `type`, an unknown `$ref`) keeps
 *   the default as written.
 *
 * JSON Schema 2020-12 §9.9.4.1 treats `default` as an annotation with no
 * validity guarantee, so an invalid one is dropped rather than reported.
 *
 * @example
 * ```ts
 * coerceDefault({ type: 'boolean' }, 'true')              // { keep: true, value: true }
 * coerceDefault({ type: 'number' }, '7')                  // { keep: true, value: 7 }
 * coerceDefault({ type: 'object' }, null)                 // { keep: false, value: null }
 * coerceDefault({ type: 'object', nullable: true }, null) // { keep: true, value: null }
 * coerceDefault({ type: 'array' }, 'eval')                // { keep: false, value: 'eval' }
 * coerceDefault({ enum: ['a', 'b'] }, "'a'")              // { keep: false, value: "'a'" }
 * ```
 */
export function coerceDefault(
  schema: DefaultSchema,
  value: unknown,
  definitions?: { readonly [name: string]: DefaultSchema },
) {
  return conformDefault(schema, value, definitions, new Set(), walkOnce<DefaultResult>())
}

/**
 * How a node reads the digits of a bigint (#312): `true` as a bigint (an `integer` with no
 * `number` or `string` type beside it and no `enum` / `const`), `false` as something else
 * (text, or a number that rounds them), `undefined` when it reads nothing (`{ minimum: 0 }`).
 * A `$ref` is read as its definition, a union through a member that reads the digits, and
 * an `allOf` with no type of its own through its members: none may read them otherwise.
 */
export function readsBigintDigits(
  node: DefaultSchema,
  definitions?: { readonly [name: string]: DefaultSchema },
) {
  /** `true` when `current` reads the digits as a bigint, `false` when as something else. */
  const walk = walkOnce<boolean | undefined>()
  function reads(current: DefaultSchema, reading: ReadonlySet<string>): boolean | undefined {
    return walk.read(current, undefined, () => readNode(current, reading))
  }
  function readNode(current: DefaultSchema, reading: ReadonlySet<string>): boolean | undefined {
    if (current.$ref !== undefined) {
      if (reading.has(current.$ref)) walk.cut()
      const target = reading.has(current.$ref) ? undefined : definitionOf(current.$ref, definitions)
      if (target === undefined) return undefined
      const { $ref, ...beside } = current
      // A bare reference is read as the definition itself, which is then read once.
      const named = Object.keys(beside).length === 0 ? target : { ...target, ...beside }
      return reads(named, new Set([...reading, $ref]))
    }
    const members = current.oneOf ?? current.anyOf
    if (members !== undefined && members.length > 0) {
      return members.some((member) => reads(member, reading) === true)
    }
    if (current.enum !== undefined || current.const !== undefined) return false
    const types = normalizeTypes(current.type).filter((type) => type !== 'null')
    if (types.length > 0) {
      return types.includes('integer') && !types.includes('number') && !types.includes('string')
    }
    const found = new Set((current.allOf ?? []).map((member) => reads(member, reading)))
    if (found.has(false)) return false
    return found.has(true) ? true : undefined
  }
  return reads(node, new Set())
}

function conformDefault(
  schema: DefaultSchema,
  value: unknown,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
  // The references already being read: a cycle ends at the reference, as written.
  reading: ReadonlySet<string>,
  walk: ReturnType<typeof walkOnce<DefaultResult>>,
): DefaultResult {
  return walk.read(schema, value, () => conformNode(schema, value, definitions, reading, walk))
}

function conformNode(
  schema: DefaultSchema,
  value: unknown,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
  reading: ReadonlySet<string>,
  walk: ReturnType<typeof walkOnce<DefaultResult>>,
): DefaultResult {
  const drop: DefaultResult = { keep: false, value }
  const asIs: DefaultResult = { keep: true, value }
  const conform = (s: DefaultSchema, v: unknown, seen: ReadonlySet<string> = reading) =>
    conformDefault(s, v, definitions, seen, walk)
  if (schema.$ref !== undefined) {
    if (reading.has(schema.$ref)) walk.cut()
    const target = reading.has(schema.$ref) ? undefined : definitionOf(schema.$ref, definitions)
    if (target === undefined) {
      return value === null && schema.nullable !== true ? drop : asIs
    }
    const { $ref, ...beside } = schema
    // A bare reference is read as the definition itself, which is then read once (#440).
    const node = Object.keys(beside).length === 0 ? target : { ...target, ...beside }
    return conform(node, value, new Set([...reading, $ref]))
  }
  const split = typeBesideUnionAsAllOf(schema)
  if (split !== undefined) return conform(split, value)
  const types = normalizeTypes(schema.type)
  const isNullable =
    schema.nullable === true ||
    types.includes('null') ||
    schema.enum?.includes(null) === true ||
    schema.const === null
  if (value === null) {
    if (isNullable) return asIs
    const members = [...(schema.oneOf ?? []), ...(schema.anyOf ?? [])]
    return members.some((member) => conform(member, null).keep) ? asIs : drop
  }
  const parts = isPlainObject(value) ? objectPartsOf(schema) : []
  if (isPlainObject(value) && parts.length > 1) {
    const isDeclaring = (part: DefaultSchema) => declaresKeys(part, definitions, reading)
    return readParts(schema, parts, value, isDeclaring, conform) ?? drop
  }
  const members = schema.oneOf ?? schema.anyOf
  if (members !== undefined && members.length > 0) {
    const results = members.map((member) => conform(member, value))
    return results[keptMemberIndex(results, value)] ?? drop
  }
  if (schema.enum !== undefined) {
    return schema.enum.some((member) => member === value) ? asIs : drop
  }
  if (schema.const !== undefined) {
    return JSON.stringify(schema.const) === JSON.stringify(value) ? asIs : drop
  }
  if (types.length === 0 && schema.allOf !== undefined) {
    // A `{ type: 'null' }` member only makes the node nullable, read above.
    const shaped = schema.allOf.filter((member) => {
      const memberTypes = normalizeTypes(member.type)
      return memberTypes.length === 0 || memberTypes.some((memberType) => memberType !== 'null')
    })
    // Digits a member keeps as a bigint (#312) are the node's when every member keeps the
    // value: as written (`{ minimum: 0 }`), as those digits, or as the number they round to
    // (`{ type: 'integer', minimum: 0 }`), in whatever order the members come.
    // Padded or signed digits are read as the digits they spell (#403).
    const text = integerDigits(value)
    if (text !== undefined) {
      const results = shaped.map((member) => conform(member, text))
      const digits = results.find((result) => result.keep && result.digits !== undefined)
      if (
        digits !== undefined &&
        results.every(
          (result) =>
            result.keep &&
            (result.value === text ||
              result.value === digits.value ||
              result.value === Number(text)),
        )
      ) {
        // A member that reads the digits as text or a number leaves no bigint to write, so
        // the default is dropped here, where the object reads whether one is kept (#336).
        return shaped.some((member) => readsBigintDigits(member, definitions) === false)
          ? drop
          : digits
      }
    }
    const result = shaped.reduce<DefaultResult>(
      (read, member) => (read.keep ? conform(member, read.value) : read),
      asIs,
    )
    // Each member reads what the one before it gave, so an earlier member may read the end
    // value otherwise (`false` read as the text `'false'`, then as a boolean again): it is
    // kept when every member keeps it as it is.
    const isSettled = shaped.every((member) => {
      const again = conform(member, result.value)
      return again.keep && again.value === result.value
    })
    return result.keep && isSettled ? result : drop
  }
  const valueTypes = types.filter((valueType) => valueType !== 'null')
  // `type: 'null'` takes nothing but the `null` read above.
  if (types.length > 0 && valueTypes.length === 0) return drop
  if (valueTypes.length === 0) {
    return schema.properties !== undefined ? (readObject(schema, value, conform) ?? drop) : asIs
  }
  const read = (type: string) => {
    if (type === 'boolean') {
      if (typeof value === 'boolean') return asIs
      if (value === 'true' || value === 'false') return { keep: true, value: value === 'true' }
      return undefined
    }
    if (type === 'number' || type === 'integer') {
      // A 64-bit integer past 2^53 written as digits keeps its digits, which `Number` would
      // round (#312), on a node with no `number` or `string` type beside its `integer`, as
      // `isBigintWire` reads one. Digits outside the format's range are dropped.
      const { format } = schema
      const digits =
        type === 'integer' && !valueTypes.includes('number') && !valueTypes.includes('string')
          ? bigintDigits(format, value)
          : undefined
      if (digits !== undefined) {
        return digits === null || format === undefined
          ? undefined
          : { keep: true, value: digits, digits: format }
      }
      const number =
        typeof value === 'number'
          ? value
          : typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))
            ? Number(value)
            : undefined
      if (number === undefined) return undefined
      if (type === 'integer' && !Number.isInteger(number)) return undefined
      return { keep: true, value: number }
    }
    if (type === 'string') {
      if (typeof value === 'string') return asIs
      if (typeof value === 'number' || typeof value === 'boolean') {
        return { keep: true, value: String(value) }
      }
      return undefined
    }
    if (type === 'array') {
      if (!Array.isArray(value)) return undefined
      const prefix = schema.prefixItems ?? []
      // A tuple is emitted with every prefix position, and with more only through an
      // `unevaluatedItems` schema (Zod's, Effect's, Valibot's and TypeBox's tuples ignore
      // `items` beside the prefix): a shorter or longer default is dropped. Without a
      // prefix, `items` reads every item: a draft-04 list as its first schema, as every
      // generator emits it (#253).
      const rest =
        prefix.length === 0
          ? isDefaultSchemaList(schema.items)
            ? firstSchemaOf(schema.items)
            : schema.items
          : isDefaultSchemaObject(schema.unevaluatedItems)
            ? schema.unevaluatedItems
            : false
      if (value.length < prefix.length) return undefined
      if (rest === false && value.length > prefix.length) return undefined
      const readItems = value.map((item: unknown, index): DefaultResult => {
        const position = index < prefix.length ? prefix[index] : rest
        // A `false` position takes no item.
        if (position === false) return { keep: false, value: item }
        return isDefaultSchemaObject(position)
          ? conform(position, item)
          : { keep: true, value: item }
      })
      if (!readItems.every((item) => item.keep)) return undefined
      // Unchanged, it is the value itself, as an unchanged object is.
      return readItems.every((item, index) => item.value === value[index])
        ? asIs
        : { keep: true, value: readItems.map((item) => item.value) }
    }
    if (type === 'object') return readObject(schema, value, conform)
    // `date`, or a type the generators do not know: taken as written.
    return asIs
  }
  // The type the value already is comes first, so `['string', 'boolean']` keeps `'true'`.
  const own = valueTypes.find(
    (type) => typeOf(value) === type || (type === 'number' && typeof value === 'number'),
  )
  return (
    (own === undefined ? undefined : read(own)) ??
    valueTypes.map(read).find((result) => result !== undefined) ??
    drop
  )
}

/**
 * The parts an object with a combinator is emitted from, each of which reads its own keys of a
 * default (#763): the keywords of the node, each `allOf` member, and its `oneOf` or `anyOf`.
 * None for a node that takes no object, or is read by its `enum` or `const`.
 */
function objectPartsOf(schema: DefaultSchema): readonly DefaultSchema[] {
  const { allOf, oneOf, anyOf, required: _required, ...own } = schema
  const types = normalizeTypes(schema.type)
  if (schema.enum !== undefined || schema.const !== undefined) return []
  if (types.length > 0 && !types.includes('object')) return []
  const isObject = types.length > 0 || schema.properties !== undefined
  return [
    ...(isObject ? [{ ...own, type: 'object' }] : []),
    ...(allOf ?? []),
    ...(oneOf === undefined ? (anyOf === undefined ? [] : [{ anyOf }]) : [{ oneOf }]),
  ]
}

/** Whether a part of an object names the keys it reads, itself or through a member. */
function declaresKeys(
  part: DefaultSchema,
  definitions: { readonly [name: string]: DefaultSchema } | undefined,
  reading: ReadonlySet<string>,
): boolean {
  if (part.$ref !== undefined) {
    const target = reading.has(part.$ref) ? undefined : definitionOf(part.$ref, definitions)
    // A reference that is not read keeps the default as written.
    return (
      target === undefined || declaresKeys(target, definitions, new Set([...reading, part.$ref]))
    )
  }
  if (part.properties !== undefined || canHoldUndeclaredKeys(part)) return true
  return [...(part.allOf ?? []), ...(part.oneOf ?? []), ...(part.anyOf ?? [])].some((member) =>
    declaresKeys(member, definitions, reading),
  )
}

/** What several parts read one value as: the keys of every object, or the value one changed. */
function mergedRead(value: unknown, read: readonly unknown[]): unknown {
  const objects = read.filter(isPlainObject)
  if (!isPlainObject(value) || objects.length < read.length) {
    return read.find((given) => given !== value) ?? value
  }
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, item]) => {
      const given = objects.flatMap((object) => (Object.hasOwn(object, key) ? [object[key]] : []))
      return given.length === 0 ? [] : [[key, mergedRead(item, given)]]
    }),
  )
}

/** Whether `read` is `whole`, or an object whose keys all are within those of `whole`. */
function isWithin(read: unknown, whole: unknown): boolean {
  if (!isPlainObject(read) || !isPlainObject(whole)) {
    return JSON.stringify(read) === JSON.stringify(whole)
  }
  return Object.entries(read).every(([key, item]) => isWithin(item, whole[key]))
}

/**
 * An object default as the parts of its schema read it together: a key stays when a part that
 * declares keys keeps it, and `required` is held to all of them. `undefined` when a part does
 * not take the result.
 */
function readParts(
  schema: DefaultSchema,
  parts: readonly DefaultSchema[],
  value: { readonly [key: string]: unknown },
  isDeclaring: (part: DefaultSchema) => boolean,
  conform: (schema: DefaultSchema, value: unknown) => DefaultResult,
): DefaultResult | undefined {
  const results = parts.map((part) => conform(part, value))
  if (!results.every((result) => result.keep)) return undefined
  const declaring = parts.flatMap((part, index) =>
    isDeclaring(part) ? [results[index]?.value] : [],
  )
  const readers = (declaring.length === 0 ? [value] : declaring).filter(isPlainObject)
  const entries = Object.entries(value).flatMap(([key, item]) => {
    const read = readers.flatMap((reader) => (Object.hasOwn(reader, key) ? [reader[key]] : []))
    // A part that reads the text of a number gives the value; one that only lets it by does not.
    return read.length === 0 ? [] : [[key, mergedRead(item, read)] as const]
  })
  const kept: { readonly [key: string]: unknown } = Object.fromEntries(entries)
  if ((schema.required ?? []).some((key) => !Object.hasOwn(kept, key))) return undefined
  const isSettled = parts.every((part) => {
    const again = conform(part, kept)
    return again.keep && isWithin(again.value, kept)
  })
  if (!isSettled) return undefined
  const isUnchanged =
    entries.length === Object.keys(value).length &&
    entries.every(([key, item]) => item === value[key])
  return { keep: true, value: isUnchanged ? value : kept }
}

/** An object default as a value of the schema, or `undefined` when it is not one. */
function readObject(
  schema: DefaultSchema,
  value: unknown,
  conform: (schema: DefaultSchema, value: unknown) => DefaultResult,
) {
  if (!isPlainObject(value)) return undefined
  const declared = schema.properties ?? {}
  const patterns = Object.entries(schema.patternProperties ?? {})
  const { additionalProperties } = schema
  // An object with no `properties` keeps its keys as written, as before any were read; one
  // closed by `additionalProperties: false` or `unevaluatedProperties: false` keeps none.
  // `unevaluatedProperties: false` closes only an object that declares its own keys and
  // has no combinator to declare others; beside an `allOf` the default stays as written.
  const isClosed =
    additionalProperties === false ||
    (schema.unevaluatedProperties === false &&
      schema.properties !== undefined &&
      schema.allOf === undefined &&
      schema.anyOf === undefined &&
      schema.oneOf === undefined)
  const isOpen = !isClosed && (schema.properties === undefined || canHoldUndeclaredKeys(schema))
  const kept: { [key: string]: unknown } = {}
  for (const [key, item] of Object.entries(value)) {
    const property = ownValue(declared, key)
    const matching = patterns.flatMap(([pattern, patternSchema]) =>
      isPatternMatch(pattern, key) ? [patternSchema] : [],
    )
    // A `false` pattern forbids the keys it matches: the key is dropped.
    if (matching.includes(false)) continue
    // The schemas that read the key, as the emitted object checks it: its property and each
    // pattern it matches, else an `additionalProperties` schema.
    const named = [...(property === undefined ? [] : [property]), ...matching].filter(
      (reader) => typeof reader === 'object',
    )
    const readers =
      named.length > 0 || property !== undefined || matching.length > 0
        ? named
        : typeof additionalProperties === 'object'
          ? [additionalProperties]
          : []
    if (readers.length === 0 && !isOpen && property === undefined && matching.length === 0) {
      continue
    }
    const result = readers.reduce<DefaultResult>(
      (read, reader) => (read.keep ? conform(reader, read.value) : read),
      { keep: true, value: item },
    )
    // Every reader checks the key, so the value it ends with must be one each of them keeps
    // as it is: patterns that read it differently (`integer` and `string`) drop the default.
    const isSettled =
      result.keep &&
      readers.every((reader) => {
        const again = conform(reader, result.value)
        return again.keep && JSON.stringify(again.value) === JSON.stringify(result.value)
      })
    if (!isSettled) return undefined
    // A plain assignment of `__proto__` would set the prototype and drop the key.
    Object.defineProperty(kept, key, {
      value: result.value,
      enumerable: true,
      writable: true,
      configurable: true,
    })
  }
  // Every `required` key is still there once the forbidden ones are dropped.
  if ((schema.required ?? []).some((key) => !Object.hasOwn(kept, key))) return undefined
  // Unchanged, it is the value itself: a union prefers the member that keeps it as written.
  const keys = Object.keys(kept)
  const isUnchanged =
    keys.length === Object.keys(value).length && keys.every((key) => kept[key] === value[key])
  return { keep: true, value: isUnchanged ? value : kept }
}

/**
 * A node with a `type` that is not `object` or `null` beside a `oneOf` or an `anyOf`, and no
 * `allOf`, read as an `allOf` of the type and the union, as the generators read it (#622): a
 * default is read through the type, then through the union, and kept when both take it.
 * `undefined` for any other node. A nullable node keeps taking `null`.
 */
function typeBesideUnionAsAllOf(schema: DefaultSchema) {
  const types = normalizeTypes(schema.type)
  if (types.length === 0 || types.some((type) => type === 'object' || type === 'null')) {
    return undefined
  }
  const { oneOf, anyOf, format, items, prefixItems, unevaluatedItems } = schema
  const union: DefaultSchema | undefined =
    oneOf === undefined ? (anyOf === undefined ? undefined : { anyOf }) : { oneOf }
  if (schema.allOf !== undefined || union === undefined) return undefined
  const typed: DefaultSchema = {
    type: types,
    ...(format !== undefined && { format }),
    ...(items !== undefined && { items }),
    ...(prefixItems !== undefined && { prefixItems }),
    ...(unevaluatedItems !== undefined && { unevaluatedItems }),
  }
  const split: DefaultSchema = {
    ...(schema.nullable === true && { nullable: true }),
    allOf: [typed, union],
  }
  return split
}

/** The definition a local `$ref` names, when `definitions` has it. */
export function definitionOf<T extends DefaultSchema>(
  ref: string,
  definitions: { readonly [name: string]: T } | undefined,
) {
  const name = definitionRef(ref)?.name
  return definitions === undefined || name === undefined ? undefined : ownValue(definitions, name)
}

function typeOf(value: unknown) {
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number'
  if (typeof value === 'string') return 'string'
  if (Array.isArray(value)) return 'array'
  if (isPlainObject(value)) return 'object'
  return undefined
}

export function isDefaultSchemaObject(
  value: DefaultSchema | readonly DefaultSchema[] | boolean | undefined,
): value is DefaultSchema {
  return typeof value === 'object' && !Array.isArray(value)
}

export function isDefaultSchemaList(
  value: DefaultSchema | readonly DefaultSchema[] | boolean | undefined,
): value is readonly DefaultSchema[] {
  return Array.isArray(value)
}

/** A list's first schema, as `itemsSchemaOf` reads it: a boolean entry checks nothing. */
export function firstSchemaOf(list: readonly DefaultSchema[]) {
  const [first] = list
  return isDefaultSchemaObject(first) ? first : undefined
}

/** Whether a generated object type accepts keys the schema does not name. */
function canHoldUndeclaredKeys(schema: {
  readonly additionalProperties?: boolean | object
  readonly patternProperties?: object
  readonly unevaluatedProperties?: boolean | object
}) {
  if (schema.additionalProperties === true || typeof schema.additionalProperties === 'object') {
    return true
  }
  if (schema.patternProperties !== undefined) return true
  return schema.unevaluatedProperties === true || typeof schema.unevaluatedProperties === 'object'
}

/**
 * A default of a bigint-format integer read for its digits (#312): its canonical digits
 * when it is text a number cannot hold exactly, `null` when the value is outside the
 * format's range, whether it is written as text or as a number (#403), and `undefined`
 * when the value is read as a number, as before (a safe integer, or anything else).
 */
export function bigintDigits(
  format: string | undefined,
  value: unknown,
): string | null | undefined {
  if (format !== 'int64' && format !== 'uint64' && format !== 'bigint') return undefined
  const text = integerDigits(value)
  const written = typeof value === 'number' && Number.isInteger(value) ? value : undefined
  if (text === undefined && written === undefined) return undefined
  const n = BigInt(text ?? written ?? 0)
  // The 64-bit range `NUMBER_RANGES` holds as literals; `bigint` has none.
  const range = format === 'bigint' ? undefined : ownValue(NUMBER_RANGES, format)
  if (
    range !== undefined &&
    (n < BigInt(range.minimum.slice(0, -1)) || n > BigInt(range.maximum.slice(0, -1)))
  ) {
    return null
  }
  // A number has rounded already, and a safe integer is read as the number it is.
  if (text === undefined || Number.isSafeInteger(Number(text))) return undefined
  return n.toString()
}
