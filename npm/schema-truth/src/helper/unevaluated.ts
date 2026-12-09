import { DEFINITION_REF_PREFIXES } from '../constants/index.js'
import { isObjectPrototypeProperty, isRecord } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { isPatternMatch } from '../utils/index.js'
import { regexConstructor, regexScope } from './regex.js'
import type { RegexScope } from './regex.js'
import { isOptionalByDefault } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/** The property names and `patternProperties` patterns a schema evaluates. */
export type EvaluatedProperties = {
  readonly names: readonly string[]
  readonly patterns: readonly string[]
}

function definitionOf(ref: string, definitions: SchemaDefinitions | undefined) {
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

/**
 * The properties a node evaluates for `unevaluatedProperties` (JSON Schema 2020-12 §11.3):
 * its own `properties` and `patternProperties`, and those of every `allOf` / `oneOf` /
 * `anyOf` / `if` / `then` / `else` / `dependentSchemas` member (`then` and `else` only beside
 * an `if`), a `$ref` read as the
 * definition it names. A branch that may not apply counts as evaluated, so a valid value
 * is never refused.
 *
 * `undefined` when every property is evaluated (an `additionalProperties` anywhere) or
 * when that cannot be told (a `$ref` `definitions` does not hold).
 */
export function evaluatedProperties(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string> = new Set(),
) {
  if (schema.additionalProperties !== undefined) return undefined
  const members: JSONSchema[] = [
    ...(schema.allOf ?? []),
    ...(schema.oneOf ?? []),
    ...(schema.anyOf ?? []),
    // `then` and `else` do nothing without an `if`, and `if` evaluates what it declares.
    ...(schema.if === undefined
      ? []
      : [schema.if, schema.then, schema.else].filter((member) => member !== undefined)),
    ...Object.values(schema.dependentSchemas ?? {}),
  ]
  const names = new Set(Object.keys(schema.properties ?? {}))
  const patterns = new Set(Object.keys(schema.patternProperties ?? {}))
  // A cycle adds nothing the first visit did not.
  if (schema.$ref !== undefined && !reading.has(schema.$ref)) {
    const target = definitionOf(schema.$ref, definitions)
    if (target === undefined) return undefined
    members.push(target)
  }
  const next = schema.$ref === undefined ? reading : new Set([...reading, schema.$ref])
  for (const member of members) {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof member !== 'object' || member === null) continue
    const evaluated = evaluatedProperties(member, definitions, next)
    if (evaluated === undefined) return undefined
    for (const name of evaluated.names) names.add(name)
    for (const pattern of evaluated.patterns) patterns.add(pattern)
  }
  return { names: [...names], patterns: [...patterns] }
}

/**
 * The emitted expression that tells whether `key` is evaluated: a lookup in the names
 * plus one `RegExp` test per pattern. With no names the lookup is left out, as `[]` is
 * typed `never[]` and `[].includes(key)` does not type-check; with neither, no key is
 * evaluated and it is `undefined`, so the caller can skip reading the key at all.
 */
export function isEvaluatedKeyExpression(
  evaluated: EvaluatedProperties,
  key: string,
  regexes: RegexScope,
): string | undefined {
  const checks = [
    ...(evaluated.names.length > 0 ? [`${JSON.stringify(evaluated.names)}.includes(${key})`] : []),
    ...evaluated.patterns.map((pattern) => `${regexes.name(pattern)}.test(${key})`),
  ]
  return checks.length > 0 ? checks.join('||') : undefined
}

/**
 * Whether `member` is an `anyOf` / `oneOf` that a key check wraps (#381): with
 * `unevaluatedProperties` or `patternProperties` beside it, it is emitted as a check on the
 * input piped into the union, which a discriminated union cannot take as an option.
 */
export function isKeyCheckedUnion(member: JSONSchema) {
  const { unevaluatedProperties: unevaluated, patternProperties: patterns } = member
  // `true` or `{}` refuses nothing, so no check wraps the union for it.
  const refuses =
    unevaluated === false || (isRecord(unevaluated) && Object.keys(unevaluated).length > 0)
  return (
    (member.anyOf !== undefined || member.oneOf !== undefined) &&
    (refuses || (patterns !== undefined && Object.keys(patterns).length > 0))
  )
}

/**
 * The emitted test that `key` is evaluated, inline: a lookup in the names, or a `RegExp`
 * built in place per pattern, for a check with no scope to declare the patterns in. `false`
 * when no key is evaluated.
 */
export function isEvaluatedKeyInline(evaluated: EvaluatedProperties, key: string) {
  const checks = [
    ...(evaluated.names.length > 0 ? [`${JSON.stringify(evaluated.names)}.includes(${key})`] : []),
    ...evaluated.patterns.map((pattern) => `${regexConstructor(pattern)}.test(${key})`),
  ]
  return checks.length === 0 ? 'false' : checks.join('||')
}

/**
 * The emitted loop body that runs `body` for a key `isEvaluated` does not cover: inside
 * an `if` when some key is evaluated, as it is when none is.
 */
export function unlessEvaluated(isEvaluated: string | undefined, body: string) {
  return isEvaluated === undefined ? body : `if(!(${isEvaluated})){${body}}`
}

/**
 * The emitted check that every key of `input` is one of a `propertyNames` enum. A key is a
 * string, so only the string members can match. With none, no key is allowed and the
 * lookup is left out: `[].includes(key)` does not type-check (`never[]`), and neither does
 * a lookup in a number array.
 */
export function propertyNamesEnumCheck(values: readonly unknown[], input: string) {
  const names = values.filter((value) => typeof value === 'string')
  return names.length === 0
    ? `globalThis.Object.keys(${input}).length===0`
    : `globalThis.Object.keys(${input}).every((key)=>${JSON.stringify(names)}.includes(key))`
}

/**
 * The emitted check that every key of `input` holds a `propertyNames` schema, or `undefined`
 * when it does not constrain keys. The keywords read are ANDed: `false` allows no key and
 * `const` allows one (as an enum of that value), `enum` is {@link propertyNamesEnumCheck},
 * `minLength` / `maxLength` count code points, and `pattern` is a `regexConstructor`
 * compiled once per check (an empty one matches every key). Other keywords (`format`, `$ref`, composition) are not read.
 */
export function propertyNamesKeyCheck(
  propertyNames: JSONSchema | boolean | undefined,
  input: string,
) {
  if (propertyNames === false) return propertyNamesEnumCheck([], input)
  if (typeof propertyNames !== 'object') return undefined
  const { pattern, enum: values, const: constValue, minLength, maxLength } = propertyNames
  const every = (predicate: string) => `globalThis.Object.keys(${input}).every((key)=>${predicate})`
  const checks = [
    // The pattern is compiled once per check, outside the per-key callback.
    ...(typeof pattern === 'string' && pattern !== ''
      ? [`((re)=>${every('re.test(key)')})(${regexConstructor(pattern)})`]
      : []),
    ...(typeof minLength === 'number'
      ? [every(`globalThis.Array.from(key).length>=${minLength}`)]
      : []),
    ...(typeof maxLength === 'number'
      ? [every(`globalThis.Array.from(key).length<=${maxLength}`)]
      : []),
    ...(Array.isArray(values) ? [propertyNamesEnumCheck(values, input)] : []),
    ...(constValue !== undefined ? [propertyNamesEnumCheck([constValue], input)] : []),
  ]
  return checks.length === 0 ? undefined : checks.join('&&')
}

/**
 * The object schema with an `unevaluatedProperties` that `additionalProperties` shadows left
 * out (JSON Schema 2020-12 §11.3): `additionalProperties` evaluates every key no property
 * or pattern names, so an `unevaluatedProperties` beside it refuses nothing, and is not
 * read as closing the object or holding the rest to a schema. The message of an
 * `unevaluatedProperties: false` carries over to an `additionalProperties: false` that has
 * none of its own.
 */
export function withoutShadowedUnevaluated(schema: JSONSchema): JSONSchema {
  if (schema.additionalProperties === undefined || schema.unevaluatedProperties === undefined) {
    return schema
  }
  const {
    unevaluatedProperties: _unevaluated,
    'x-unevaluatedProperties-message': message,
    ...rest
  } = schema
  // Both keywords refuse the same keys when `additionalProperties` closes the object, so the
  // message given for either still applies.
  return rest.additionalProperties === false &&
    schema.unevaluatedProperties === false &&
    rest['x-additionalProperties-message'] === undefined &&
    message !== undefined
    ? { ...rest, 'x-additionalProperties-message': message }
    : rest
}

/** The emitted test that `key` is an own key of `input`. */
export function ownKeyCheck(input: string, key: string) {
  return `globalThis.Object.hasOwn(${input},${JSON.stringify(key)})`
}

/** The emitted test that every key of `required` is an own key of `input`. */
export function requiredKeysCheck(input: string, required: readonly string[]) {
  return `${JSON.stringify(required)}.every((key)=>globalThis.Object.hasOwn(${input},key))`
}

/**
 * Whether Zod's and Valibot's objects read the key at all. They leave `__proto__` out of
 * what they read and of their output, as a guard against prototype pollution, so the
 * generated schema neither requires it nor waits on it: a `required` or `dependentRequired`
 * list is read without it, and a dependency keyed on it never applies (#314).
 */
export function isReadKey(key: string) {
  return key !== '__proto__'
}

/**
 * A `dependentRequired` as Zod's and Valibot's objects can hold it: the entries whose key
 * {@link isReadKey}, each with the dependencies that are, an empty list (which always
 * holds) left out.
 */
export function readDependentRequired(dependentRequired: JSONSchema['dependentRequired']) {
  return Object.entries(dependentRequired ?? {})
    .filter(([key]) => isReadKey(key))
    .map(([key, deps]): readonly [string, readonly string[]] => [key, deps.filter(isReadKey)])
    .filter(([, deps]) => deps.length > 0)
}

/**
 * Whether a declared property is read through the prototype chain by Zod's and Valibot's
 * objects, which test `key in input`: one named like an `Object.prototype` member
 * (`constructor`, `toString`, `valueOf`, ...). Left as it is, `{}` answers the inherited
 * function and an optional property refuses it (#281). `__proto__` is not read at all.
 */
export function isInheritedName(key: string) {
  return key !== '__proto__' && isObjectPrototypeProperty(key)
}

/** The keys a branch evaluates when it applies, or `all` when every key then is. */
type BranchEvaluated = EvaluatedProperties | 'all'

/**
 * The keys an object's own key check reads, branch by branch (JSON Schema 2020-12 §11.3):
 * its own `properties` and `patternProperties`, and, for `unevaluatedProperties` without
 * `additionalProperties`, those an `if` / `then` / `else` or a `dependentSchemas` entry
 * declares, each counted only where that branch applies. `additionalProperties` reads
 * only the own keys.
 */
export type ObjectEvaluatedKeys = {
  readonly own: EvaluatedProperties
  /** The keys `if` and `then` evaluate when `if` passes, and `else` when it fails. */
  readonly conditional?: { readonly passed: BranchEvaluated; readonly failed: BranchEvaluated }
  /** The keys a `dependentSchemas` entry evaluates when its key is present. */
  readonly dependent: readonly (readonly [key: string, evaluated: BranchEvaluated])[]
}

/** The keys the members evaluate beyond the object's own (`own`), or `all`. */
function branchEvaluated(
  members: readonly (JSONSchema | undefined)[],
  own: EvaluatedProperties,
  definitions: SchemaDefinitions | undefined,
): BranchEvaluated {
  const names = new Set<string>()
  const patterns = new Set<string>()
  for (const member of members) {
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof member !== 'object' || member === null) continue
    const evaluated = evaluatedProperties(member, definitions)
    if (evaluated === undefined) return 'all'
    for (const name of evaluated.names) names.add(name)
    for (const pattern of evaluated.patterns) patterns.add(pattern)
  }
  return {
    names: [...names].filter((name) => !own.names.includes(name)),
    patterns: [...patterns].filter((pattern) => !own.patterns.includes(pattern)),
  }
}

function isEmptyBranch(evaluated: BranchEvaluated) {
  return evaluated !== 'all' && evaluated.names.length === 0 && evaluated.patterns.length === 0
}

/** The string names of a `required` list; anything else names none. */
function requiredNames(required: unknown): readonly string[] {
  return Array.isArray(required)
    ? required.filter((name): name is string => typeof name === 'string')
    : []
}

/**
 * The keys an object's own key check reads, branch by branch ({@link ObjectEvaluatedKeys}).
 * `isOwnDefault` says whether a property's emitter fills it with a default, by default
 * {@link isOptionalByDefault}; Valibot, which drops a member default it can't take, passes
 * `isOptionalByKeptDefault` (#412).
 */
export function objectEvaluatedKeys(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  isOwnDefault: (
    property: JSONSchema,
    definitions?: SchemaDefinitions,
  ) => boolean = isOptionalByDefault,
): ObjectEvaluatedKeys {
  const own = {
    names: Object.keys(schema.properties ?? {}),
    patterns: Object.keys(schema.patternProperties ?? {}),
  }
  if (schema.additionalProperties !== undefined || schema.unevaluatedProperties === undefined) {
    return { own, dependent: [] }
  }
  // The key check reads the parsed value, which holds a property's `default` whether or not
  // the input sent it, so a branch whose condition reads a defaulted property cannot tell
  // whether it applies: its keys are left unevaluated, which refuses rather than accepts.
  // A default the property's emitter keeps (its own, or an `allOf` default-only member's),
  // or a Zod `x-prefault`, fills the key in.
  const isDefaulted = (key: string) => {
    const property = schema.properties?.[key]
    return (
      typeof property === 'object' &&
      (isOwnDefault(property, definitions) || property['x-prefault'] !== undefined)
    )
  }
  const defaultedNames = Object.keys(schema.properties ?? {}).filter(isDefaulted)
  // The keys `if` declares, those its patterns match, and those it requires all read the
  // parsed value (#272).
  const ifReadsDefault =
    typeof schema.if === 'object' &&
    ([...Object.keys(schema.if.properties ?? {}), ...requiredNames(schema.if.required)].some(
      isDefaulted,
    ) ||
      Object.keys(schema.if.patternProperties ?? {}).some((pattern) =>
        defaultedNames.some((name) => isPatternMatch(pattern, name)),
      ))
  // `then` and `else` do nothing without an `if`.
  const conditional =
    schema.if === undefined || ifReadsDefault
      ? undefined
      : {
          passed: branchEvaluated([schema.if, schema.then], own, definitions),
          failed: branchEvaluated([schema.else], own, definitions),
        }
  const dependent = Object.entries(schema.dependentSchemas ?? {})
    .filter(([key]) => !isDefaulted(key))
    .map(([key, member]) => [key, branchEvaluated([member], own, definitions)] as const)
  return { own, ...(conditional && { conditional }), dependent }
}

/** Whether a branch of the object evaluates a key, so its own keys are not all it allows. */
export function hasBranchKeys(keys: ObjectEvaluatedKeys) {
  return (
    (keys.conditional !== undefined &&
      (!isEmptyBranch(keys.conditional.passed) || !isEmptyBranch(keys.conditional.failed))) ||
    keys.dependent.some(([, evaluated]) => !isEmptyBranch(evaluated))
  )
}

/** The condition is built only for a branch that declares a key, so an empty one reads no test. */
function branchCheck(
  condition: () => string,
  evaluated: BranchEvaluated,
  key: string,
  regexes: RegexScope,
) {
  if (evaluated === 'all') return condition()
  const isEvaluated = isEvaluatedKeyExpression(evaluated, key, regexes)
  return isEvaluated === undefined ? undefined : `(${condition()}&&(${isEvaluated}))`
}

/**
 * The name the `if` test is bound to: a `$` never survives into a schema identifier
 * (`toPascalCase` strips it), so no `$ref` can read it (#306), as with `$re0`.
 */
const IF_PASSED = '$ifPassed'

/**
 * The emitted key check `check` builds from {@link isEvaluatedObjectKeyExpression}, with the
 * `if` schema tested once per value rather than once per key: when a branch reads the
 * test, the check is wrapped in a call that computes it first (`$ifPassed`).
 */
export function evaluatedObjectKeysCheck(
  keys: ObjectEvaluatedKeys,
  key: string,
  input: string,
  ifPasses: () => string,
  check: (isEvaluated: string | undefined) => string,
) {
  const reads = { if: false }
  const regexes = regexScope()
  const isEvaluated = isEvaluatedObjectKeyExpression(
    keys,
    key,
    input,
    () => {
      reads.if = true
      return IF_PASSED
    },
    regexes,
  )
  // Each pattern is compiled once for the check, outside the per-key callback.
  return regexes.wrap(
    reads.if ? `((${IF_PASSED})=>${check(isEvaluated)})(${ifPasses()})` : check(isEvaluated),
  )
}

/**
 * The emitted expression that tells whether `key` of `input` is evaluated: an own key, or
 * one a branch that applies declares. `ifPasses` is the target's test of `input` against
 * the `if` schema. A `dependentSchemas` entry applies when its key is the object's own, not
 * an inherited name such as `constructor`. `undefined` when no key is evaluated.
 */
export function isEvaluatedObjectKeyExpression(
  keys: ObjectEvaluatedKeys,
  key: string,
  input: string,
  ifPasses: () => string,
  regexes: RegexScope,
) {
  const checks = [
    isEvaluatedKeyExpression(keys.own, key, regexes),
    ...(keys.conditional === undefined
      ? []
      : [
          branchCheck(ifPasses, keys.conditional.passed, key, regexes),
          branchCheck(() => `!(${ifPasses()})`, keys.conditional.failed, key, regexes),
        ]),
    ...keys.dependent.map(([dependentKey, evaluated]) =>
      branchCheck(
        () => `globalThis.Object.hasOwn(${input},${JSON.stringify(dependentKey)})`,
        evaluated,
        key,
        regexes,
      ),
    ),
  ].filter((check) => check !== undefined)
  return checks.length > 0 ? checks.join('||') : undefined
}
