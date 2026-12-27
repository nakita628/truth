import {
  hasCombinator,
  isArktypeDefinition,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../../guard/index.js'
import {
  onBigints,
  onReadValue,
  arktypePreprocess,
  callbackReturn,
  callbackType,
  evaluatedObjectKeysCheck,
  objectEvaluatedKeys,
  ownProperties,
  propertyEmitOptions,
  propertyNamesKeyCheck,
  withoutShadowedUnevaluated,
  makeOwnKey,
  nonEmptyMessage,
  rejectKey,
  objectGuard,
  narrowPredicate,
} from '../../../helper/index.js'
import { withRegex } from '../../../helper/regex.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { arktype } from './arktype.js'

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
  /**
   * An object definition with its narrows. Inside a scope they stay in definition syntax
   * (`[def, ":", fn]`), which the scope resolves; outside, they chain on `type(def)`.
   */
  function composeNarrows(definition: string, narrows: readonly string[], scopeMode: boolean) {
    if (scopeMode) return narrows.reduce((acc, n) => `[${acc},":",${n}]`, definition)
    return narrows.reduce((acc, n) => `${acc}.narrow(${n})`, `type(${definition})`)
  }

  /** `expr` intersected with an object narrowed by `check`, a member of its own. */
  function objectMember(expr: string, check: string) {
    if (isArktype && isArktypeDefinition(expr)) return `[${expr},"&",["object",":",${check}]]`
    const wrapped = isArktypeDefinition(expr) ? `type(${expr})` : expr
    return `${wrapped}.and(type("object").narrow(${check}))`
  }

  /** A schema that checks a value the object has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema) {
    // In a scope the check sees the value that was sent, whose `int64` is not a bigint yet.
    const held = isArktype ? schemaOfValue : onBigints(schemaOfValue, input, options?.definitions)
    const [member, memberOptions] = onReadValue(held, options)
    return callbackType(arktype(member, rootName, isArktype, memberOptions), isArktype)
  }

  function objectBody(schema: JSONSchema, guard: string | undefined) {
    // The guard is an intersection member of its own, not a narrow on the object: a narrow on
    // an object that holds a transform makes it a morph root, and ArkType then runs neither
    // side's transforms in an `allOf` of two. It goes on before any `x-properties-message`,
    // which stays outermost.
    const guarded = (expr: string) => (guard === undefined ? expr : objectMember(expr, guard))
    // An empty message is none: it writes no `.describe("")` (#350). It describes every form
    // of the object, the early returns below included, as the node drops its `description`
    // for it (#367 review).
    const propsMessage = nonEmptyMessage(schema['x-properties-message'])
    const errorMessage = nonEmptyMessage(schema['x-error-message'])
    // ArkType writes a description for the object itself: a key that fails keeps its own.
    const ownMessage = propsMessage ?? errorMessage
    const describedBy = (expr: string) => {
      if (ownMessage === undefined) return expr
      if (isArktype && isArktypeDefinition(expr)) {
        return `[${expr},"@",${JSON.stringify(ownMessage)}]`
      }
      const wrapped = isArktypeDefinition(expr) ? `type(${expr})` : expr
      return `${wrapped}.describe(${JSON.stringify(ownMessage)})`
    }
    // A key-set keyword with no message of its own reads `x-error-message`, as the untyped
    // object-key check does. An empty message is none (#350).
    const minimumMessage = nonEmptyMessage(schema['x-minProperties-message']) ?? errorMessage
    const maximumMessage = nonEmptyMessage(schema['x-maxProperties-message']) ?? errorMessage
    // v3.0: dedicated x-patternProperties-message (split from x-pattern-message)
    const patternPropsMessage =
      nonEmptyMessage(schema['x-patternProperties-message']) ?? errorMessage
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
          conditionSchema === undefined ? 'false' : `${readValue(conditionSchema)}.allows(data)`,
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
          // below, as an own key (#182). A parameter object is copied onto a null-prototype
          // object first (below), so its keys are own already.
          if (
            !required.has(key) &&
            isObjectPrototypeProperty(key) &&
            !isStringWireLocation(options?.paramIn)
          ) {
            inheritedOptionalTypes.set(key, parsed)
            return `${safeKey}:"unknown"`
          }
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
          const s = readValue(subSchema)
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
      // A `false` branch is a schema too: one no value meets.
      if (schema.if === undefined) return []
      const ifS = readValue(schema.if)
      const thenS = schema.then === undefined ? undefined : readValue(schema.then)
      const elseS = schema.else === undefined ? undefined : readValue(schema.else)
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
      extraKeysMember === undefined ? narrowed : objectMember(narrowed, extraKeysMember),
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

  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return arktype(schema, rootName, isArktype, options)
  return objectBody(schema, objectGuard(schema, options))
}
