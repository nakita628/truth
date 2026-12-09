import {
  hasCombinator,
  isArktypeDefinition,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../guard/index.js'
import {
  arktypeDefault,
  arktypePreprocess,
  callbackReturn,
  callbackType,
  evaluatedObjectKeysCheck,
  objectEvaluatedKeys,
  ownProperties,
  propertyEmitOptions,
  propertyNamesKeyCheck,
  withoutShadowedUnevaluated,
} from '../../helper/index.js'
import { withRegex } from '../../helper/regex.js'
import type { EmitOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { makeOwnKey, normalizeTypes } from '../../utils/index.js'
import { arktype, rejectKey } from './arktype.js'
import { nonEmptyMessage } from './number.js'

/**
 * An object definition with its narrows. Inside a scope they stay in definition syntax
 * (`[def, ":", fn]`), which the scope resolves; outside, they chain on `type(def)`.
 */
function composeNarrows(definition: string, narrows: readonly string[], scopeMode: boolean) {
  if (scopeMode) return narrows.reduce((acc, n) => `[${acc},":",${n}]`, definition)
  return narrows.reduce((acc, n) => `${acc}.narrow(${n})`, `type(${definition})`)
}

/**
 * Compose a `.narrow(...)` argument with an optional error message.
 * - With message: `(data, ctx) => predicate || ctx.mustBe("msg")`
 * - Without message: `(data) => predicate`
 */
function narrowPredicate(predicate: string, message?: string) {
  return message
    ? callbackReturn('(data, ctx)', `${predicate} || ctx.mustBe(${JSON.stringify(message)})`)
    : callbackReturn('(data)', predicate)
}

/** `expr` intersected with an object narrowed by `check`, a member of its own. */
function objectMember(expr: string, check: string, isArktype: boolean) {
  if (isArktype && isArktypeDefinition(expr)) return `[${expr},"&",["object",":",${check}]]`
  const wrapped = isArktypeDefinition(expr) ? `type(${expr})` : expr
  return `${wrapped}.and(type("object").narrow(${check}))`
}

/**
 * Generate an Arktype object schema for a JSON Schema object node.
 *
 * Combinators (oneOf/anyOf/allOf/not) delegate to the main `arktype` entry.
 * JSON Schema 2020-12 keywords (`minProperties`, `maxProperties`,
 * `propertyNames`, `patternProperties`, `dependentRequired`) are emitted as
 * `.narrow(...)` chains. When narrows are applied, the result is always in
 * wrapped form (`type({...}).narrow(...)`) regardless of `isArktype`.
 */
export function object(
  input: JSONSchema,
  rootName: string,
  isArktype: boolean,
  options?: EmitOptions,
) {
  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return arktype(schema, rootName, isArktype, options)
  return objectBody(schema, rootName, isArktype, options, objectGuard(schema, options))
}

/** Own keys of every array or function, which a required key can name and still let one in. */
function isArrayOrFunctionKey(key: string) {
  // ArkType's required-key check also reads an inherited member (`map`, `bind`).
  return (
    key === 'length' ||
    key === 'name' ||
    key === 'prototype' ||
    /^\d+$/u.test(key) ||
    key in Array.prototype ||
    key in Function.prototype
  )
}

/**
 * The narrow that refuses arrays and functions, which ArkType's object domain holds (#168):
 * only for a node typed `object` (an untyped one holds every non-object as well), and not
 * when a required key they lack already rules them out. A parameter object is built from
 * text, never one. `Array` is read off `globalThis`, as a schema may be named `Array`.
 */
function objectGuard(schema: JSONSchema, options: EmitOptions | undefined) {
  const types = Array.isArray(schema.type) ? schema.type : [schema.type]
  // A node that also takes an array (`type: ['object', 'array']`) keeps taking one.
  if (!types.includes('object') || types.includes('array')) return undefined
  if (isStringWireLocation(options?.paramIn)) return undefined
  if ((schema.required ?? []).some((key) => !isArrayOrFunctionKey(key))) return undefined
  return narrowPredicate(
    '!globalThis.Array.isArray(data) && typeof data !== "function"',
    nonEmptyMessage(schema['x-error-message']) ?? 'an object',
  )
}

/** A combinator member with no `type` and no `$ref`, whose type the node gives it. */
function isUntypedMember(member: JSONSchema) {
  return member.type === undefined && member.$ref === undefined
}

/**
 * A member typed `object` and no other value type, which carries its own guard
 * (`['object', 'array']` takes arrays and carries none).
 */
function isTypedObjectMember(member: JSONSchema) {
  const types = normalizeTypes(member.type).filter((type) => type !== 'null')
  return types.length === 1 && types[0] === 'object'
}

/**
 * The guard as an intersection member of its own, for a node typed `object` whose fields sit
 * in untyped combinator members, which the object node never sees (#320). `undefined` when
 * the node takes no guard, or (in an intersection) a member is itself typed `object` and so
 * carries one.
 */
export function objectGuardMember(
  schema: JSONSchema,
  members: readonly JSONSchema[],
  isArktype: boolean,
  options: EmitOptions | undefined,
  isUnion = false,
) {
  // One member typed `object` guards an intersection; a union lets an array in through any
  // untyped member, so it takes the guard whatever the other members are.
  if (!members.some(isUntypedMember)) return undefined
  if (!isUnion && members.some(isTypedObjectMember)) return undefined
  // Only a node of no other value type: `['object', 'string']` takes a string. `null` (a
  // nullable node) joins outside this member, so the guard does not refuse it.
  const types = normalizeTypes(schema.type).filter((type) => type !== 'null')
  if (types.length !== 1 || types[0] !== 'object') return undefined
  const guard = objectGuard(schema, options)
  if (guard === undefined) return undefined
  return isArktype ? `["object",":",${guard}]` : `type("object").narrow(${guard})`
}

function objectBody(
  schema: JSONSchema,
  rootName: string,
  isArktype: boolean,
  options: EmitOptions | undefined,
  guard: string | undefined,
) {
  // The guard is an intersection member of its own, not a narrow on the object: a narrow on
  // an object that holds a transform makes it a morph root, and ArkType then runs neither
  // side's transforms in an `allOf` of two. It goes on before any `x-properties-message`,
  // which stays outermost.
  const guarded = (expr: string) =>
    guard === undefined ? expr : objectMember(expr, guard, isArktype)
  // An empty message is none: it writes no `.describe("")` (#350). It describes every form
  // of the object, the early returns below included, as the node drops its `description`
  // for it (#367 review).
  const propsMessage = nonEmptyMessage(schema['x-properties-message'])
  const describedBy = (expr: string) => {
    if (propsMessage === undefined) return expr
    if (isArktype && isArktypeDefinition(expr)) {
      return `[${expr},"@",${JSON.stringify(propsMessage)}]`
    }
    const wrapped = isArktypeDefinition(expr) ? `type(${expr})` : expr
    return `${wrapped}.describe(${JSON.stringify(propsMessage)})`
  }
  const errorMessage = nonEmptyMessage(schema['x-error-message'])
  // A key-set keyword with no message of its own reads `x-error-message`, as the untyped
  // object-key check does. An empty message is none (#350).
  const minimumMessage = nonEmptyMessage(schema['x-minProperties-message']) ?? errorMessage
  const maximumMessage = nonEmptyMessage(schema['x-maxProperties-message']) ?? errorMessage
  // v3.0: dedicated x-patternProperties-message (split from x-pattern-message)
  const patternPropsMessage = nonEmptyMessage(schema['x-patternProperties-message']) ?? errorMessage
  const propNamesMessage = nonEmptyMessage(schema['x-propertyNames-message']) ?? errorMessage
  const depReqMessage = nonEmptyMessage(schema['x-dependentRequired-message']) ?? errorMessage
  const depSchMessage = nonEmptyMessage(schema['x-dependentSchemas-message']) ?? errorMessage
  // x-additionalProperties-message / x-unevaluatedProperties-message: specific
  // keyword takes precedence. ArkType's `type({...})` rejects extras by default,
  // so the narrow fires for the standalone case.
  // An empty message is none, so it adds no extra-keys narrow of its own (#350).
  const addlPropsMessage = nonEmptyMessage(schema['x-additionalProperties-message'])
  const unevalPropsRawMessage = nonEmptyMessage(schema['x-unevaluatedProperties-message'])

  const propertyNamesNarrow = () => {
    const check = propertyNamesKeyCheck(schema.propertyNames, 'data')
    return check === undefined ? '' : narrowPredicate(check, propNamesMessage)
  }

  const patternPropertiesNarrows = () =>
    schema.patternProperties
      ? Object.entries(schema.patternProperties).map(([pattern, propSchema]) => {
          const s = callbackType(arktype(propSchema, rootName, isArktype, options), isArktype)
          return narrowPredicate(
            withRegex(
              pattern,
              (re) =>
                `globalThis.Object.entries(data).every(([key, value]) => !${re}.test(key) || ${s}.allows(value))`,
            ),
            patternPropsMessage,
          )
        })
      : []

  // ── additionalProperties: schema → type({"[string]": ...}) + propertyNames ──
  // With `properties` or patterns beside it, `additionalProperties` covers only the keys
  // they leave, handled with them below.
  if (
    typeof schema.additionalProperties === 'object' &&
    schema.properties === undefined &&
    !readsRecordKeys(schema)
  ) {
    const innerLiteral = `{"[string]":${arktype(schema.additionalProperties, rootName, isArktype, options)}}`
    const narrows = [propertyNamesNarrow()].filter((a) => a !== '')
    if (narrows.length > 0) {
      return describedBy(guarded(composeNarrows(innerLiteral, narrows, isArktype)))
    }
    return describedBy(guarded(isArktype ? innerLiteral : `type(${innerLiteral})`))
  }

  const properties = schema.properties ?? {}
  // A required key no property declares only has to be present, with any value.
  const undeclaredRequired = (schema.required ?? []).filter(
    (key) => !Object.hasOwn(properties, key),
  )
  // With no `properties`, an object no keyword reads the keys of is any object, open or not.
  if (!schema.properties && !readsObjectKeys(schema)) {
    return describedBy(guarded(isArktype ? '{}' : 'type({})'))
  }

  // A key a declared property or a `patternProperties` pattern covers is evaluated, and for
  // `unevaluatedProperties` one an `if` / `then` / `else` or `dependentSchemas` branch that
  // applies declares.
  const evaluatedKeys = objectEvaluatedKeys(schema, options?.definitions)
  const conditionSchema = schema.if
  const keysCheck = (check: (isEvaluated: string | undefined) => string) =>
    evaluatedObjectKeysCheck(
      evaluatedKeys,
      'key',
      'data',
      () =>
        conditionSchema === undefined
          ? 'false'
          : `${callbackType(arktype(conditionSchema, rootName, isArktype, options), isArktype)}.allows(data)`,
      check,
    )
  const onlyEvaluatedKeys = keysCheck((isEvaluated) =>
    isEvaluated === undefined
      ? 'globalThis.Object.keys(data).length === 0'
      : `globalThis.Object.keys(data).every((key) => ${isEvaluated})`,
  )
  // `"+": "reject"` refuses every undeclared key, a key a pattern allows included: with
  // patterns, the narrow below refuses the keys neither covers instead. An open object
  // (`additionalProperties: true`) keeps its undeclared keys, ArkType's default, as the
  // other targets keep them.
  // A message for the extra keys (its own, or `x-error-message`) needs the narrow to refuse
  // them: `"+": "reject"` fails the value first, with ArkType's own message (#361).
  const extraKeysMessage = addlPropsMessage ?? errorMessage
  // A required key no property declares is in the literal (below), where `"+": "reject"`
  // would take it as declared; the narrow refuses it as an extra key, as JSON Schema does,
  // so the result does not depend on a message (#369).
  const hasUndeclaredRequired = (schema.required ?? []).some(
    (key) => !Object.hasOwn(schema.properties ?? {}, key),
  )
  const isNarrowClosed =
    schema.additionalProperties === false &&
    schema.patternProperties === undefined &&
    (extraKeysMessage !== undefined || hasUndeclaredRequired)
  const additionalMode =
    schema.additionalProperties === false &&
    schema.patternProperties === undefined &&
    !isNarrowClosed
      ? 'reject'
      : undefined
  const required = new Set(schema.required)
  // A parameter object is copied onto a null-prototype object first (below), so its keys
  // are own already.
  const isInheritedOptional = (key: string) =>
    !required.has(key) && isObjectPrototypeProperty(key) && !isStringWireLocation(options?.paramIn)
  // The type of each such key, which the narrow below checks it against.
  const inheritedOptionalTypes = new Map<string, string>()
  const props = [
    ...Object.entries(properties)
      .map(([key, propSchema]) => {
        const parsed = arktype(
          propSchema,
          rootName,
          isArktype,
          propertyEmitOptions(key, propSchema, options) ?? options,
        )
        if (!parsed) return null
        const isRequired = required.has(key)
        const baseSafeKey = makeOwnKey(key)
        const safeKey = isRequired
          ? baseSafeKey
          : baseSafeKey.startsWith('"')
            ? JSON.stringify(`${key}?`)
            : `"${key}?"`
        // An optional key named like an `Object.prototype` member is checked in a narrow
        // below, as an own key (#182).
        if (isInheritedOptional(key)) {
          inheritedOptionalTypes.set(key, parsed)
          return `${safeKey}:"unknown"`
        }
        // A default makes the key optional and fills it in, in ArkType's own syntax (#414).
        const propOptions = propertyEmitOptions(key, propSchema, options) ?? options
        const defaultValue = arktypeDefault(
          propSchema,
          propOptions?.definitions,
          isStringWireLocation(propOptions?.paramIn),
        )
        if (defaultValue !== undefined) return `${baseSafeKey}:[${parsed},"=",${defaultValue}]`
        return `${safeKey}:${parsed}`
      })
      .filter((p) => p !== null),
    ...undeclaredRequired.map((key) => `${makeOwnKey(key)}:"unknown"`),
  ]
  const additionalProp = additionalMode ? `"+":"${additionalMode}"` : undefined
  const allProps = [...props, additionalProp].filter((p) => p !== undefined)

  const innerLiteral = `{${allProps.join(',')}}`

  const minPropertiesNarrow =
    typeof schema.minProperties === 'number'
      ? narrowPredicate(
          `globalThis.Object.keys(data).length >= ${schema.minProperties}`,
          minimumMessage,
        )
      : ''
  const maxPropertiesNarrow =
    typeof schema.maxProperties === 'number'
      ? narrowPredicate(
          `globalThis.Object.keys(data).length <= ${schema.maxProperties}`,
          maximumMessage,
        )
      : ''
  // ArkType reads a declared key through the prototype chain, so an absent key named like
  // an `Object.prototype` member (`toString`, `constructor`) finds the inherited one and
  // passes; such a required key is checked as an own key, as the other targets do (#140).
  const inheritedRequired = [...required].filter(isObjectPrototypeProperty)
  const inheritedRequiredNarrow =
    inheritedRequired.length > 0
      ? narrowPredicate(
          inheritedRequired
            .map((key) => `globalThis.Object.hasOwn(data,${JSON.stringify(key)})`)
            .join(' && '),
          errorMessage,
        )
      : ''
  // An optional key of that kind finds the inherited member when it is absent, which its
  // schema refuses (`toString?: string` against `{}`), so it is read only when it is own.
  // The key is typed `unknown` and checked with `.allows`, so its morphs do not run (#263).
  const inheritedOptionalNarrows = [...inheritedOptionalTypes].map(([key, parsed]) => {
    const name = JSON.stringify(key)
    const valueType = callbackType(parsed, isArktype)
    const expected =
      errorMessage === undefined ? `${valueType}.description` : JSON.stringify(errorMessage)
    return callbackReturn(
      '(data, ctx)',
      `!globalThis.Object.hasOwn(data,${name}) || ${valueType}.allows(data[${name}]) || ${rejectKey(expected, name)}`,
    )
  })
  const dependentRequiredNarrows: readonly string[] = schema.dependentRequired
    ? Object.entries(schema.dependentRequired)
        // An empty list always holds.
        .filter(([, deps]) => deps.length > 0)
        .map(([key, deps]) => {
          const depsCheck = deps
            .map((dependency) => `globalThis.Object.hasOwn(data,${JSON.stringify(dependency)})`)
            .join(' && ')
          return narrowPredicate(
            `!globalThis.Object.hasOwn(data,${JSON.stringify(key)}) || (${depsCheck})`,
            depReqMessage,
          )
        })
    : []
  // v3.0: dependentSchemas — when key present, the whole object must
  // additionally satisfy the named sub-schema.
  const dependentSchemasNarrows: readonly string[] = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas).map(([key, subSchema]) => {
        const s = callbackType(arktype(subSchema, rootName, isArktype, options), isArktype)
        return narrowPredicate(
          `!globalThis.Object.hasOwn(data,${JSON.stringify(key)}) || ${s}.allows(data)`,
          depSchMessage,
        )
      })
    : []
  // v3.0: x-additionalProperties-message narrows extras-rejection
  // when additionalProperties: false.
  // Beside patterns the narrow refuses the keys neither covers, on the object.
  const additionalPropertiesNarrow =
    schema.additionalProperties === false && schema.patternProperties !== undefined
      ? narrowPredicate(onlyEvaluatedKeys, extraKeysMessage)
      : ''
  // In place of `"+": "reject"` the check is an intersection member of its own, as the guard
  // is: a narrow on the object literal would make one holding a transform a morph root
  // (#367 review).
  const extraKeysMember = isNarrowClosed
    ? narrowPredicate(onlyEvaluatedKeys, extraKeysMessage)
    : undefined
  const unevaluatedPropertiesNarrow = (() => {
    // `additionalProperties` as a schema holds the keys no property or pattern covers, as
    // `unevaluatedProperties` does here.
    const restSchema =
      typeof schema.additionalProperties === 'object'
        ? schema.additionalProperties
        : schema.unevaluatedProperties
    if (restSchema === undefined || restSchema === true) return ''
    // A narrow emitted anyway reads `x-error-message` without a message of its own (#359 review).
    const message =
      (typeof schema.additionalProperties === 'object'
        ? addlPropsMessage
        : unevalPropsRawMessage) ?? errorMessage
    if (restSchema === false) {
      return narrowPredicate(onlyEvaluatedKeys, message)
    }
    if (typeof restSchema === 'object') {
      const s = callbackType(arktype(restSchema, rootName, isArktype, options), isArktype)
      return narrowPredicate(
        keysCheck((isEvaluated) =>
          isEvaluated === undefined
            ? `globalThis.Object.values(data).every((value) => ${s}.allows(value))`
            : `globalThis.Object.entries(data).every(([key, value]) => ${isEvaluated} || ${s}.allows(value))`,
        ),
        message,
      )
    }
    return ''
  })()

  const ifThenElseNarrows = (() => {
    if (!schema.if) return []
    const ifS = callbackType(arktype(schema.if, rootName, isArktype, options), isArktype)
    const thenS = schema.then
      ? callbackType(arktype(schema.then, rootName, isArktype, options), isArktype)
      : undefined
    const elseS = schema.else
      ? callbackType(arktype(schema.else, rootName, isArktype, options), isArktype)
      : undefined
    if (!thenS && !elseS) return []
    const ifMessage = nonEmptyMessage(schema['x-if-message'])
    const thenMessage = nonEmptyMessage(schema['x-then-message']) ?? ifMessage
    const elseMessage = nonEmptyMessage(schema['x-else-message']) ?? ifMessage
    const parts: string[] = []
    if (thenS) {
      parts.push(narrowPredicate(`!${ifS}.allows(data) || ${thenS}.allows(data)`, thenMessage))
    }
    if (elseS) {
      parts.push(narrowPredicate(`${ifS}.allows(data) || ${elseS}.allows(data)`, elseMessage))
    }
    return parts
  })()

  const narrows = [
    minPropertiesNarrow,
    maxPropertiesNarrow,
    inheritedRequiredNarrow,
    ...inheritedOptionalNarrows,
    propertyNamesNarrow(),
    ...patternPropertiesNarrows(),
    ...dependentRequiredNarrows,
    ...dependentSchemasNarrows,
    additionalPropertiesNarrow,
    unevaluatedPropertiesNarrow,
    ...ifThenElseNarrows,
  ].filter((a) => a !== '')

  const narrowed =
    narrows.length > 0
      ? composeNarrows(innerLiteral, narrows, isArktype)
      : isArktype
        ? innerLiteral
        : `type(${innerLiteral})`
  const baseExpr = guarded(
    extraKeysMember === undefined ? narrowed : objectMember(narrowed, extraKeysMember, isArktype),
  )
  const described = describedBy(baseExpr)
  // A parameter object answers an `Object.prototype` name it was not sent with the
  // inherited member, so it is copied onto a null-prototype object before the check, and
  // back onto a plain one after it.
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  if (!isStringWireLocation(options?.paramIn) || !hasInheritedName) return described
  const owned = arktypePreprocess([ownProperties('data')], described, 'object', isArktype)
  // Inside a scope the pipe goes through the scope in a thunk, which ArkType resolves at
  // `export()` (#102), so an alias in it resolves; the global `type(...)` cannot.
  return isArktype && isArktypeDefinition(owned)
    ? `() => $.type(${owned}).pipe((data) => ({ ...data }))`
    : `${owned}.pipe((data) => ({ ...data }))`
}
