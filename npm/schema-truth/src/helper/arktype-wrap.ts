import { isArktypeDefinition, isArktypeScopeThunk, isNullable, isQuoted } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { readCodeExtension } from './code-extensions.js'
import type { CodeExtensionOptions } from './code-extensions.js'

/**
 * The most members a string-DSL union of string literals (`"'a' | 'b' | ..."`) may have.
 * ArkType parses the string at the type level, and a longer union exceeds TypeScript's
 * instantiation depth (TS2589), so a longer one is written another way.
 */
const ARKTYPE_STRING_UNION_LIMIT = 16

/**
 * The most members a string-DSL union may have when one of them is not a string literal
 * (`null`, a number, a keyword such as `string`): such a union exceeds TypeScript's
 * instantiation depth sooner, at 13 members.
 */
const ARKTYPE_MIXED_UNION_LIMIT = 12

/** A string-DSL member that is one string literal. */
const DSL_STRING_LITERAL_PATTERN = /^'[^'\\]*'$/u

/** The most members a string-DSL union of `members` may have. */
export function arktypeUnionLimit(members: readonly string[]) {
  return members.every((member) => DSL_STRING_LITERAL_PATTERN.test(member))
    ? ARKTYPE_STRING_UNION_LIMIT
    : ARKTYPE_MIXED_UNION_LIMIT
}

/**
 * The top-level members of a string-DSL definition (its text without the outer quotes):
 * the text split at each ` | ` outside a quoted literal (where a backslash escapes the next
 * character) and outside brackets.
 */
export function dslUnionMembers(definition: string) {
  return dslSplit(definition, ' | ')
}

/**
 * Whether a string-DSL definition (its text without the outer quotes) would need
 * parentheses as an operand: it has a top-level `|`, or an `&` too where `withIntersection`
 * says the operator binds tighter than `&` (`[]`). `[]` applies only to the operand right
 * before it and `&` binds tighter than `|`, so `'a' | 'b'[]` reads as `'a' | ('b'[])`.
 * Such an operand is combined at runtime instead (`.array()`, `.and(...)`): a parenthesized
 * union inside a longer string costs TypeScript more instantiation depth than the
 * union limits allow for.
 */
export function dslNeedsGroup(definition: string, withIntersection = false) {
  return (
    dslSplit(definition, ' | ').length > 1 ||
    (withIntersection && dslSplit(definition, ' & ').length > 1)
  )
}

/** The definition split at each `separator` outside a quoted literal and outside brackets. */
function dslSplit(definition: string, separator: string) {
  const members: string[] = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < definition.length; i += 1) {
    const char = definition[i]
    if (quote !== '') {
      if (char === '\\') i += 1
      else if (char === quote) quote = ''
    } else if (char === "'" || char === '"') {
      quote = char
    } else if (char === '(' || char === '[' || char === '{') {
      depth += 1
    } else if (char === ')' || char === ']' || char === '}') {
      depth -= 1
    } else if (depth === 0 && definition.startsWith(separator, i)) {
      members.push(definition.slice(start, i))
      start = i + separator.length
      i += separator.length - 1
    }
  }
  members.push(definition.slice(start))
  return members
}

/**
 * A definition a callback checks values against at validation time. Inside
 * `scope({...})` it goes through the scope (bound to `$`), which resolves the aliases
 * it may name; the global `type(...)` cannot. An expression that already evaluates to a
 * `Type` is used as it is.
 */
export function callbackType(source: string, scopeMode: boolean) {
  // A thunk through the scope is called when the check runs, for the `Type` it returns.
  if (isArktypeScopeThunk(source)) return `(${source})()`
  if (scopeMode) return isArktypeDefinition(source) ? `$.type(${source})` : source
  return isQuoted(source) ? `type(${source})` : source
}

/**
 * A callback that reaches the scope through `$`: its return type is spelled out, since
 * `$` is still being declared where the callback is written and TypeScript would
 * otherwise infer the scope's type from itself.
 */
export function callbackReturn(params: string, body: string) {
  return `${params}${body.includes('$.type(') ? ': boolean' : ''} => ${body}`
}

/**
 * Options accepted by {@link arktypeWrap}.
 *
 * `scopeMode` marks output that is being emitted inside `scope({...})`. There,
 * a definition may name a scope-local alias (`"Member"`, `"Member[]"`), which
 * only the scope can resolve — passing it to the global `type(...)` is a type
 * error. Scope mode therefore composes with ArkType's tuple expressions
 * (`[def, "@", text]`, `[def, "|", "null"]`), which stay in definition syntax
 * and so resolve against the scope.
 */
export type ArktypeWrapOptions = CodeExtensionOptions & {
  /**
   * The expression is the `null` schema itself (a `type: 'null'` node): nullability adds
   * nothing to it, so it is not wrapped a second time.
   */
  readonly nullSchema?: boolean
  readonly scopeMode?: boolean
}

/**
 * `inner` read after `readers`, each a `(data) => ...` arrow over the raw value: a morph
 * from `input` that pipes into `inner`, with `.to()` for a bare definition. Inside a scope
 * a definition is piped to in definition syntax (`[[input, "=>", reader], "|>", inner]`),
 * which the scope resolves; `.to()` on the global `type(...)` cannot resolve an alias.
 */
export function arktypePreprocess(
  readers: readonly string[],
  inner: string,
  input: 'unknown' | 'object' = 'unknown',
  scopeMode = false,
) {
  const [first, ...rest] = readers
  if (first === undefined) return inner
  if (scopeMode && isArktypeDefinition(inner)) {
    // Each later reader is its own `unknown` morph, so TypeScript reads its input as
    // `unknown` rather than narrowing it from the reader before.
    const morph = rest.reduce(
      (acc, reader) => `[${acc},"|>",["unknown","=>",${reader}]]`,
      `["${input}","=>",${first}]`,
    )
    return `[${morph},"|>",${inner}]`
  }
  if (isArktypeDefinition(inner)) {
    return `type("${input}").pipe(${readers.join(',')}).to(${inner})`
  }
  return `type("${input}").pipe(${readers.join(',')},${inner})`
}

/**
 * Wraps an ArkType schema string with `.or("null")`, `.brand()` and
 * `.describe()` based on the JSON Schema's `nullable` / `x-brand` fields and
 * OpenAPI `description`.
 *
 * Metadata mapping (ArkType `.describe()`):
 * - `description` → `.describe(text)`, or `[def, "@", text]` in scope mode
 *
 * Other OpenAPI metadata fields (`examples`, `deprecated`, `externalDocs`,
 * `readOnly`, `writeOnly`) are NOT emitted because ArkType's `.configure()`
 * requires `ArkEnv["meta"]` interface augmentation for non-standard keys,
 * which the user must opt in to. Emitting them here could produce TypeScript
 * compile errors in consumer projects.
 *
 * @see https://arktype.io/docs/configuration
 */
export function arktypeWrap(arktypeStr: string, schema: JSONSchema, options?: ArktypeWrapOptions) {
  const inScope = options?.scopeMode === true
  const isDefinition = isArktypeDefinition
  // ArkType builds the error of a union with `null` from its branches' domains ("must be an
  // object or null"), whatever a branch is described as, so the node's message is set on the
  // union as its problem. The errors under it (an element, a narrow) keep their own (#366).
  const nodeMessage = schema['x-error-message']
  const withProblem = (union: string) => {
    if (nodeMessage === undefined || nodeMessage === '') return union
    const problem = `{problem:(ctx) => ${JSON.stringify(`must be ${nodeMessage}`)} + (ctx.actual ? " (was " + ctx.actual + ")" : "")}`
    if (inScope && isDefinition(union)) return `[${union},"@",${problem}]`
    return `${isDefinition(union) ? `type(${union})` : union}.configure(${problem})`
  }
  // `.readonly()` exists on an object or array type, not on a union with `null`, so a
  // nullable readonly node is made readonly before `null` joins it (#285).
  const isReadonlyNullable =
    schema['x-readonly'] === true && isNullable(schema) && options?.nullSchema !== true
  if (isReadonlyNullable) {
    const readonlyBase = isArktypeScopeThunk(arktypeStr)
      ? `${arktypeStr}.readonly()`
      : inScope && isDefinition(arktypeStr)
        ? `() => $.type(${arktypeStr}).readonly()`
        : `${isDefinition(arktypeStr) ? `type(${arktypeStr})` : arktypeStr}.readonly()`
    const nullableReadonly = withProblem(
      inScope ? `[${readonlyBase},"|","null"]` : `${readonlyBase}.or("null")`,
    )
    const { 'x-readonly': _readonly, nullable: _nullable, type: types, ...rest } = schema
    const [first, ...others] = (typeof types === 'string' ? [types] : (types ?? [])).filter(
      (type) => type !== 'null',
    )
    return arktypeWrap(
      nullableReadonly,
      first === undefined ? rest : { ...rest, type: [first, ...others] },
      options,
    )
  }
  // A quoted definition takes the string-union shortcut instead of `.or`, unless the
  // union with `null` would be too long for the string DSL.
  const withNullable =
    isNullable(schema) && options?.nullSchema !== true
      ? withProblem(
          isQuoted(arktypeStr) &&
            dslUnionMembers(arktypeStr.slice(1, -1)).length < ARKTYPE_MIXED_UNION_LIMIT
            ? `"${arktypeStr.slice(1, -1)} | null"`
            : inScope && isDefinition(arktypeStr)
              ? `[${arktypeStr},"|","null"]`
              : `type(${arktypeStr}).or("null")`,
        )
      : arktypeStr
  const brand = schema['x-brand']
  const narrow = readCodeExtension(schema, 'x-narrow', options)
  const morph = readCodeExtension(schema, 'x-morph', options)
  const pipeExt = readCodeExtension(schema, 'x-pipe', options)
  const chain = [
    schema['x-readonly'] === true ? '.readonly()' : '',
    typeof brand === 'string' ? `.brand(${JSON.stringify(brand)})` : '',
    narrow ?? '',
    morph ?? '',
    pipeExt ?? '',
  ].join('')
  // Inside a scope the global `type(...)` cannot resolve an alias, so a wrapper goes through
  // the scope in a thunk, which ArkType resolves at `export()` (#102); the description
  // rides inside it.
  // Only a definition can name a scope alias; an expression keeps its chain, as before.
  if (inScope && chain !== '' && isDefinition(withNullable)) {
    const described =
      schema.description === undefined ? '' : `.describe(${JSON.stringify(schema.description)})`
    // A thunk already goes through the scope, so the chain goes on it as it is.
    return isArktypeScopeThunk(withNullable)
      ? `${withNullable}${chain}${described}`
      : `() => $.type(${withNullable})${chain}${described}`
  }
  const withCodeExts =
    chain === ''
      ? withNullable
      : isDefinition(withNullable)
        ? `type(${withNullable})${chain}`
        : `${withNullable}${chain}`
  if (schema.description === undefined) return withCodeExts
  const text = JSON.stringify(schema.description)
  if (inScope && isDefinition(withCodeExts)) return `[${withCodeExts},"@",${text}]`
  const callable = isDefinition(withCodeExts) ? `type(${withCodeExts})` : withCodeExts
  return `${callable}.describe(${text})`
}
