import {
  DEFAULT_ROOT_NAME,
  DEFINITION_REF_PREFIXES,
  NON_IDENTIFIER_CHARACTER_PATTERN,
  NUMBER_RANGES,
  OPENAPI_COMPONENT_SUFFIX_MAP,
} from '../constants/index.js'
import { isArrowExpression, isValidIdentifier } from '../guard/index.js'

export { OPENAPI_COMPONENT_SUFFIX_MAP } from '../constants/index.js'

/**
 * Convert string to PascalCase (first character uppercase).
 *
 * When the input contains characters that are not valid in a TypeScript
 * identifier (whitespace, dots, slashes, etc.) the input is routed through
 * {@link toIdentifierPascalCase} so the generated variable name remains
 * parseable. Hyphens and underscores are preserved for back-compat with
 * upstream titles that already generated working code.
 *
 * @example
 * ```ts
 * toPascalCase('animal')                     // 'Animal'
 * toPascalCase('userProfile')                // 'UserProfile'
 * toPascalCase('Self-Referencing Entities')  // 'SelfReferencingEntities'
 * ```
 */
export function toPascalCase(name: string) {
  if (NON_IDENTIFIER_CHARACTER_PATTERN.test(name)) return toIdentifierPascalCase(name)
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * Encode non-ASCII characters as `u<hex codepoint>` so they survive identifier
 * normalization instead of being stripped (which collapses every non-ASCII name
 * to the same `Schema`, producing duplicate declarations). Pure-ASCII input is
 * returned unchanged, so identifier generation stays byte-for-byte identical for
 * the overwhelming majority of specs.
 *
 * @example
 * ```ts
 * encodeNonAscii('User')          // 'User'
 * encodeNonAscii('日本語')         // 'u65e5u672cu8a9e'
 * ```
 */
export function encodeNonAscii(name: string) {
  // Iterating by code point is the point here: splitting a surrogate pair would encode
  // one character as two escapes.
  // oxlint-disable-next-line typescript/no-misused-spread -- code-point iteration is intended
  return [...name]
    .map((ch) => {
      const cp = ch.codePointAt(0) ?? 0
      return cp > 0x7f ? `u${cp.toString(16)}` : ch
    })
    .join('')
}

/**
 * Convert string to a valid PascalCase identifier.
 *
 * Splits by non-alphanumeric characters and capitalizes each segment.
 * Handles hyphens, underscores, dots, spaces, leading numbers, and non-ASCII characters.
 *
 * @example
 * ```ts
 * toIdentifierPascalCase('user-name')   // 'UserName'
 * toIdentifierPascalCase('hello_world') // 'HelloWorld'
 * toIdentifierPascalCase('123value')    // '_123Value'
 * toIdentifierPascalCase('user')        // 'User'
 * ```
 */
export function toIdentifierPascalCase(name: string) {
  const parts = encodeNonAscii(name)
    .split(/[^a-zA-Z0-9]+/u)
    .filter(Boolean)
  if (parts.length === 0) return DEFAULT_ROOT_NAME
  const result = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
  if (/^[0-9]/u.test(result)) {
    const prefixed = `_${result}`
    return prefixed.replace(
      /([0-9])([a-z])/u,
      (_, digit, letter: string) => `${digit}${letter.toUpperCase()}`,
    )
  }
  return result
}

export function normalizeTypes(types?: string | readonly string[]) {
  if (types === undefined) return []
  if (typeof types === 'string') return [types]
  return [...types]
}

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
 * What a walk over a schema remembers, so a node reached many times is read once (#440): a
 * chain of definitions that each name the next twice otherwise doubles the work at every
 * level. A result is kept by the node it was read from and by `key` (the value read
 * against it, or whatever else the result depends on). `cut` marks a reference a cycle
 * ended at: a result read while one was cut depends on the path that led there, and is
 * not kept.
 */
export function walkOnce<Result>() {
  const results = new Map<object, Map<unknown, { readonly result: Result }>>()
  const state = { cuts: 0 }
  return {
    cut() {
      state.cuts += 1
    },
    read(node: object, key: unknown, compute: () => Result) {
      const known = results.get(node)?.get(key)
      if (known !== undefined) return known.result
      const before = state.cuts
      const result = compute()
      if (state.cuts === before) {
        const byKey = results.get(node) ?? new Map<unknown, { readonly result: Result }>()
        byKey.set(key, { result })
        results.set(node, byKey)
      }
      return result
    },
  }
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

/** An object default as a value of the schema, or `undefined` when it is not one. */
function readObject(
  schema: DefaultSchema,
  value: unknown,
  conform: (schema: DefaultSchema, value: unknown) => DefaultResult,
) {
  if (!isDeclaredObject(value)) return undefined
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
    const property = Object.hasOwn(declared, key) ? declared[key] : undefined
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
  if (definitions === undefined) return undefined
  for (const prefix of DEFINITION_REF_PREFIXES) {
    if (!ref.startsWith(prefix)) continue
    const rest = ref.slice(prefix.length)
    if (rest === '' || rest.includes('/')) return undefined
    const name = decodeURIComponent(rest)
    return Object.hasOwn(definitions, name) ? definitions[name] : undefined
  }
  return undefined
}

function typeOf(value: unknown) {
  if (typeof value === 'boolean') return 'boolean'
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number'
  if (typeof value === 'string') return 'string'
  if (Array.isArray(value)) return 'array'
  if (isDeclaredObject(value)) return 'object'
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

function isDeclaredObject(value: unknown): value is { readonly [key: string]: unknown } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether `key` matches a `patternProperties` pattern; a pattern RegExp cannot read matches none. */
export function isPatternMatch(pattern: string, key: string) {
  // As the emitted validators build it: with the `u` flag when the pattern compiles with it,
  // without it otherwise (`^x\-`).
  for (const flags of ['u', '']) {
    try {
      return new RegExp(pattern, flags).test(key)
    } catch {
      // Try the next flags.
    }
  }
  return false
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
 * A message as the expression an emitted check evaluates for each issue: an arrow source
 * is applied to the issue, a sentence becomes a string literal.
 *
 * @example
 * ```ts
 * issueMessageExpression('Invalid')                  // '"Invalid"'
 * issueMessageExpression('(issue) => issue.path[0]') // '((issue) => issue.path[0])(issue)'
 * ```
 */
export function issueMessageExpression(message: string) {
  return isArrowExpression(message) ? `(${message})(issue)` : JSON.stringify(message)
}

/**
 * Format an error message argument using the Zod v4 unified `error` parameter.
 *
 * @example
 * ```ts
 * zodError('Name must be 3-20 characters') // '{error:"Name must be 3-20 characters"}'
 * zodError('(val) => `Expected ${val}`')   // '{error:(val) => `Expected ${val}`}'
 * ```
 */
export function zodError(message: string) {
  return isArrowExpression(message) ? `{error:${message}}` : `{error:${JSON.stringify(message)}}`
}

/** `zodError(message)` as a trailing argument, or nothing when there is no message. */
export function zodErrorPart(message: string | undefined) {
  return message ? `,${zodError(message)}` : ''
}

/**
 * Build the base `{error:...}` argument for a Zod v4 schema constructor when
 * `x-error-message` (type / generic) and/or `x-required-message`
 * (`issue.input === undefined`) are present.
 */
export function zodBaseError(typeMessage: string | undefined, requiredMessage: string | undefined) {
  if (typeMessage === undefined && requiredMessage === undefined) return ''
  if (requiredMessage === undefined && typeMessage !== undefined) return zodError(typeMessage)
  if (requiredMessage !== undefined && typeMessage === undefined) {
    return `{error:(issue)=>issue.input===undefined?${JSON.stringify(requiredMessage)}:undefined}`
  }
  return `{error:(issue)=>issue.input===undefined?${JSON.stringify(requiredMessage)}:${JSON.stringify(typeMessage)}}`
}

/**
 * Format an error message argument for Valibot.
 *
 * @example
 * ```ts
 * valibotError('Must be valid')          // '"Must be valid"'
 * valibotError('(issue) => issue.input') // '(issue) => issue.input'
 * ```
 */
export function valibotError(message: string) {
  return isArrowExpression(message) ? message : JSON.stringify(message)
}

/** `valibotError(message)` as a trailing argument, or nothing when there is no message. */
export function valibotErrorPart(message: string | undefined) {
  return message ? `,${valibotError(message)}` : ''
}

/**
 * Format an error message annotation for Effect Schema.
 *
 * Effect Schema v4 types the `message` annotation as a plain `string` (v3 took
 * a `() => string` thunk), so an arrow-expression message has no place to go
 * and is emitted as its source text — see {@link effectMessage}.
 *
 * @example
 * ```ts
 * effectError('Required') // '{message:"Required"}'
 * ```
 */
export function effectError(message: string) {
  return `{message:${effectMessage(message)}}`
}

/** `effectError(message)` as a trailing argument, or nothing when there is no message. */
export function effectErrorPart(message: string | undefined) {
  return message ? `,${effectError(message)}` : ''
}

/**
 * The `message` annotation value for Effect Schema v4: a string literal.
 *
 * @example
 * ```ts
 * effectMessage('Required') // '"Required"'
 * ```
 */
export function effectMessage(message: string) {
  return JSON.stringify(message)
}

/**
 * Resolve an OpenAPI $ref string to a variable name with the appropriate suffix
 *
 * @example
 * ```ts
 * resolveOpenAPIRef('#/components/schemas/User')      // 'UserSchema'
 * resolveOpenAPIRef('#/components/parameters/UserId') // 'UserIdParamsSchema'
 * resolveOpenAPIRef('#/definitions/Address')          // null
 * ```
 */
export function resolveOpenAPIRef($ref: string) {
  for (const { prefix, suffix } of OPENAPI_COMPONENT_SUFFIX_MAP) {
    if ($ref.startsWith(prefix)) {
      const rawName = decodeURIComponent($ref.slice(prefix.length))
      return toIdentifierPascalCase(rawName) + suffix
    }
  }
  return null
}

/**
 * Encode a property key safely for object literal output.
 * Bare identifiers stay unquoted; everything else is JSON-encoded.
 *
 * @example
 * ```ts
 * makeSafeKey('foo')      // 'foo'
 * makeSafeKey('foo-bar')  // '"foo-bar"'
 * makeSafeKey('123')      // '"123"'
 * ```
 */
export function makeSafeKey(key: string) {
  return isValidIdentifier(key) ? key : JSON.stringify(key)
}

/**
 * A key in an object literal in value position: `makeSafeKey`, but `__proto__` is a computed
 * key. A plain `__proto__:` (quoted or not) sets the literal's prototype instead of an own
 * property.
 */
export function makeOwnKey(key: string) {
  return key === '__proto__' ? '["__proto__"]' : makeSafeKey(key)
}

/** Whether `JSON.stringify` writes nothing for `value` (and `null` for it in an array). */
function isUnwritable(value: unknown) {
  return value === undefined || typeof value === 'function' || typeof value === 'symbol'
}

/** Whether `value` is an object `JSON.stringify` reads through its `toJSON`. */
function hasToJSON(value: unknown): value is { readonly toJSON: () => unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toJSON' in value &&
    typeof value.toJSON === 'function'
  )
}

/** A quoted key in an object literal in value position, `__proto__` computed (`makeOwnKey`). */
export function quotedOwnKey(key: string) {
  return key === '__proto__' ? '["__proto__"]' : JSON.stringify(key)
}

/**
 * A JSON value as a JavaScript expression: what `JSON.stringify` writes, but an object's
 * `__proto__` key is computed, so the value keeps it as an own property.
 */
export function jsonLiteral(value: unknown): string {
  // As `JSON.stringify` reads them: a `Date` (a YAML timestamp) through its `toJSON`, and an
  // array item it cannot write as `null`.
  if (hasToJSON(value)) return jsonLiteral(value.toJSON())
  if (Array.isArray(value)) {
    return `[${value.map((item: unknown) => (isUnwritable(item) ? 'null' : jsonLiteral(item))).join(',')}]`
  }
  if (typeof value !== 'object' || value === null) return JSON.stringify(value)
  const members = Object.entries(value).flatMap(([key, item]) =>
    isUnwritable(item) ? [] : [`${quotedOwnKey(key)}:${jsonLiteral(item)}`],
  )
  return `{${members.join(',')}}`
}

/**
 * Text that spells an integer, as its digits (`-?\d+`): the text may be padded, carry a
 * leading `+` and end in an integral `.0` (#403). `undefined` for anything else.
 */
export function integerDigits(value: unknown) {
  if (typeof value !== 'string') return undefined
  const match = /^([+-]?)(\d+)(?:\.0+)?$/u.exec(value.trim())
  if (match === null) return undefined
  return `${match[1] === '-' ? '-' : ''}${match[2] ?? ''}`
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
  const range = format === 'bigint' ? undefined : NUMBER_RANGES[format]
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

/**
 * Whether `value` is digit text, `-?\d+`: the spelling {@link bigintDigits} reads. It need not
 * be canonical (`"07"`, `"-0"`) or past 2^53 (`"7"`), which the callers check.
 */
export function isBigintDigits(value: unknown): value is string {
  return typeof value === 'string' && /^-?\d+$/u.test(value)
}
