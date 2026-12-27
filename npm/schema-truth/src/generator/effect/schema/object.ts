import {
  hasCombinator,
  hasConditional,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../../guard/index.js'
import {
  effectPreprocess,
  evaluatedObjectKeysCheck,
  isOptionalByDefault,
  objectEvaluatedKeys,
  ownProperties,
  propertyEmitOptions,
  propertyNamesKeyCheck,
  requiredMessageOf,
  withoutShadowedUnevaluated,
  effectEncoded,
  effectError,
  effectErrorPart,
  effectTakes,
  makeOwnKey,
  wholeValueMessage,
  onBigints,
} from '../../../helper/index.js'
import type { SchemaDefinitions } from '../../../helper/index.js'
import { withRegex } from '../../../helper/regex.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { effectMessage } from '../../../utils/index.js'
import { effect } from './effect.js'

export function object(
  input: JSONSchema,
  rootName: string,
  isEffect: boolean,
  options?: EmitOptions,
) {
  /**
   * Generate an Effect Schema object node.
   *
   * Dispatches `additionalProperties` to `Schema.Record` (Schema), `Schema.Struct`
   * (otherwise). Combinators (oneOf/anyOf/allOf/not) delegate to the main
   * `effect` entry. JSON Schema 2020-12 keywords (`minProperties`,
   * `maxProperties`, `propertyNames`, `patternProperties`, `dependentRequired`)
   * become `Schema.makeFilter(...)` filters passed to the schema's `.check(...)`.
   */
  /**
   * Whether a property's own emitter fills its key with a default (#391): a kept `default` or
   * a default-only `allOf` member, on the property or on an `allOf` member of it, which the
   * member's emitter carries out. A default on a field inside it does not count.
   */
  function hasOwnDefaultOf(schema: JSONSchema, definitions?: SchemaDefinitions): boolean {
    return (
      isOptionalByDefault(schema, definitions) ||
      (schema.allOf ?? []).some((member) => hasOwnDefaultOf(member, definitions))
    )
  }

  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return effect(schema, rootName, isEffect, options)

  // The sources that ask whether `member` takes the object being read, and the `value` of a key
  // of it that the struct does not declare, which is held to the side it is read from.
  const takes = (schemaOfValue: JSONSchema) => {
    const member = onBigints(schemaOfValue, schema, options?.definitions)
    return effectTakes(member, effect(member, rootName, isEffect, options), 'input', options)
  }
  const takesValue = (member: JSONSchema) => {
    const code = effectEncoded(member, effect(member, rootName, isEffect, options), options)
    return effectTakes(member, code, 'value', options)
  }
  const errorMessage = schema['x-error-message']
  const errorArg = effectErrorPart(errorMessage)
  // Reported for a value that is not an object; a key that fails keeps its own message.
  const annotation = errorMessage ? `.annotate(${effectError(errorMessage)})` : ''
  const minimumMessage = schema['x-minProperties-message'] ?? errorMessage
  const minErrorArg = effectErrorPart(minimumMessage)
  const maximumMessage = schema['x-maxProperties-message'] ?? errorMessage
  const maxErrorArg = effectErrorPart(maximumMessage)
  // v3.0: 1 keyword = 1 message
  const patternPropsMessage = schema['x-patternProperties-message'] ?? errorMessage
  const patternErrorArg = effectErrorPart(patternPropsMessage)
  const propNamesMessage = schema['x-propertyNames-message'] ?? errorMessage
  const propNamesErrorArg = effectErrorPart(propNamesMessage)
  const depReqMessage = schema['x-dependentRequired-message']
  const depReqErrorArg = depReqMessage ? `,${effectError(depReqMessage)}` : errorArg
  const depSchMessage = schema['x-dependentSchemas-message']
  const depSchErrorArg = depSchMessage ? `,${effectError(depSchMessage)}` : errorArg
  // x-additionalProperties-message / x-unevaluatedProperties-message: specific
  // keyword takes precedence (additionalProperties > unevaluatedProperties).
  const addlPropsMessage = schema['x-additionalProperties-message']
  const unevalPropsMessage =
    schema.unevaluatedProperties === false ? schema['x-unevaluatedProperties-message'] : undefined
  const strictExtrasMessage = addlPropsMessage ?? unevalPropsMessage

  const propertyNamesFilter = () => {
    const check = propertyNamesKeyCheck(schema.propertyNames, 'input')
    return check === undefined ? '' : `Schema.makeFilter((input)=>${check}${propNamesErrorArg})`
  }

  const patternPropertiesFilters = () =>
    schema.patternProperties
      ? Object.entries(schema.patternProperties).map(([pattern, propSchema]) => {
          const isTaken = takesValue(propSchema)
          return `Schema.makeFilter((input)=>${withRegex(pattern, (re) => `globalThis.Object.entries(input).every(([key,value])=>!${re}.test(key)||${isTaken})`)}${patternErrorArg})`
        })
      : []

  // ── additionalProperties: schema → Schema.Record(...) + propertyNames ──
  // With `properties` or patterns beside it, `additionalProperties` covers only the keys
  // they leave, handled with them below.
  if (
    typeof schema.additionalProperties === 'object' &&
    schema.properties === undefined &&
    !readsRecordKeys(schema)
  ) {
    const record = `Schema.Record(Schema.String,${effect(schema.additionalProperties, rootName, isEffect, options)})${annotation}`
    const checks = [propertyNamesFilter()].filter((a) => a !== '')
    return checks.length > 0 ? `${record}.check(${checks.join(',')})` : record
  }

  const properties = schema.properties ?? {}
  // A required key no property declares only has to be present.
  const undeclaredRequired = (schema.required ?? []).filter(
    (key) => !Object.hasOwn(properties, key),
  )
  // The keys the key check counts as evaluated, branch by branch.
  const evaluatedKeys = objectEvaluatedKeys(schema, options?.definitions)
  const unevaluated = schema.unevaluatedProperties
  const closed = schema.additionalProperties === false || unevaluated === false
  // The schema a key no property names and no pattern matches is held to.
  const extraSchema =
    typeof schema.additionalProperties === 'object'
      ? schema.additionalProperties
      : typeof unevaluated === 'object'
        ? unevaluated
        : undefined
  const extraMessage =
    typeof schema.additionalProperties === 'object'
      ? schema['x-additionalProperties-message']
      : schema['x-unevaluatedProperties-message']
  // The keywords whose check needs the undeclared keys kept (with `readsUndeclaredKeys`).
  const checksKeys =
    undeclaredRequired.length > 0 ||
    extraSchema !== undefined ||
    closed ||
    schema.propertyNames !== undefined ||
    schema.dependentSchemas !== undefined
  // With no `properties`, an object no keyword reads the keys of is any object, open or not,
  // and one only patterns read is a record they check.
  const { patternProperties: _patterns, ...withoutPatterns } = schema
  if (!schema.properties && !readsObjectKeys(withoutPatterns)) {
    if (schema.patternProperties) {
      const record = `Schema.Record(Schema.String,Schema.Unknown)${annotation}`
      const checks = patternPropertiesFilters().filter((a) => a !== '')
      return checks.length > 0 ? `${record}.check(${checks.join(',')})` : record
    }
    // `Schema.Struct({})` takes any value but `null` and `undefined` (#746).
    return `Schema.Record(Schema.String,Schema.Unknown)${annotation}`
  }

  const required = new Set(schema.required)
  const props = Object.entries(properties)
    .map(([key, propSchema]) => {
      const parsed = effect(
        propSchema,
        rootName,
        isEffect,
        propertyEmitOptions(key, propSchema, options) ?? options,
      )
      if (!parsed) return null
      const safeKey = makeOwnKey(key)
      const isRequired = required.has(key)
      // `Schema.withDecodingDefault` already makes the encoded key optional, so
      // a defaulted property must not be wrapped again. Only the property's own default
      // (a kept one beside it, or a default-only `allOf` member) does; one an inner field
      // carries does not, so the property's optionality follows `required` (#391).
      const hasOwnDefault = hasOwnDefaultOf(propSchema, options?.definitions)
      const hasDecodingDefault = hasOwnDefault && parsed.includes('Schema.withDecodingDefault')
      // An optional property may be left out, not set to `undefined`: JSON has no
      // `undefined`, so `Schema.optionalKey` (`a?: T`, as Zod's `.exactOptional()`) and not
      // `Schema.optional` (`a?: T | undefined`).
      if (!isRequired && !hasDecodingDefault) return `${safeKey}:Schema.optionalKey(${parsed})`
      // A struct reports a missing key itself, with the `messageMissingKey` of the key's
      // annotations and never with a message of its schema: a required key's
      // `x-required-message`, also one its `$ref` or `allOf` names, is given to the key. A key
      // with a decoding default is never missing (#637).
      const missingKeyMessage = hasDecodingDefault
        ? undefined
        : requiredMessageOf(propSchema, options?.definitions)
      return missingKeyMessage === undefined
        ? `${safeKey}:${parsed}`
        : `${safeKey}:${parsed}.annotateKey({messageMissingKey:${effectMessage(missingKeyMessage)}})`
    })
    .filter((p) => p !== null)

  // A struct drops the keys it does not declare before a filter sees the value, so a
  // keyword that reads those keys (`if`/`then`/`else` sub-schemas may name them too) needs
  // the object to keep them. v4 spells an index signature as
  // `Schema.StructWithRest(struct, [record])`.
  const readsUndeclaredKeys =
    // An open object keeps its undeclared keys, as the other targets do.
    schema.additionalProperties === true ||
    hasConditional(schema) ||
    schema.patternProperties !== undefined ||
    schema.propertyNames !== undefined ||
    schema.minProperties !== undefined ||
    schema.maxProperties !== undefined ||
    schema.dependentRequired !== undefined ||
    checksKeys
  const struct = `Schema.Struct({${props.join(',')}})`
  const record = 'Schema.Record(Schema.String,Schema.Unknown)'
  const rawBase = readsUndeclaredKeys
    ? `Schema.StructWithRest(${struct},[${record}])`
    : props.length === 0 && schema.type !== undefined
      ? record
      : struct
  const propsMessage = schema['x-properties-message']
  const partialBase = propsMessage
    ? wholeValueMessage(rawBase, propsMessage)
    : `${rawBase}${annotation}`

  const minPropertiesFilter =
    typeof schema.minProperties === 'number'
      ? `Schema.makeFilter((input)=>globalThis.Object.keys(input).length>=${schema.minProperties}${minErrorArg})`
      : ''
  const maxPropertiesFilter =
    typeof schema.maxProperties === 'number'
      ? `Schema.makeFilter((input)=>globalThis.Object.keys(input).length<=${schema.maxProperties}${maxErrorArg})`
      : ''
  const dependentRequiredFilters: readonly string[] = schema.dependentRequired
    ? Object.entries(schema.dependentRequired)
        // An empty list always holds.
        .filter(([, deps]) => deps.length > 0)
        .map(([key, deps]) => {
          const depsCheck = deps
            .map((dependency) => `globalThis.Object.hasOwn(input,${JSON.stringify(dependency)})`)
            .join('&&')
          return `Schema.makeFilter((input)=>!globalThis.Object.hasOwn(input,${JSON.stringify(key)})||(${depsCheck})${depReqErrorArg})`
        })
    : []
  // v3.0: dependentSchemas — when key present, the whole object must
  // additionally satisfy the named sub-schema.
  const dependentSchemasFilters: readonly string[] = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas).map(
        ([key, subSchema]) =>
          `Schema.makeFilter((input)=>!globalThis.Object.hasOwn(input,${JSON.stringify(key)})||${takes(subSchema)}${depSchErrorArg})`,
      )
    : []
  const requiredPresentFilter =
    undeclaredRequired.length > 0
      ? `Schema.makeFilter((input)=>${JSON.stringify(undeclaredRequired)}.every((key)=>globalThis.Object.hasOwn(input,key))${errorArg})`
      : ''
  // A key no property names and no pattern matches: refused when the object is closed,
  // held to `unevaluatedProperties` when that is a schema. v4 takes `onExcessProperty`
  // only as a decoding option, not from the schema, so the struct cannot refuse it itself.
  const conditionSchema = schema.if
  const keysCheck = (check: (isEvaluated: string | undefined) => string) =>
    evaluatedObjectKeysCheck(
      evaluatedKeys,
      'key',
      'input',
      () => (conditionSchema === undefined ? 'false' : takes(conditionSchema)),
      check,
    )
  const unevaluatedKeysFilter = closed
    ? `Schema.makeFilter((input)=>${keysCheck((isEvaluated) => (isEvaluated === undefined ? 'globalThis.Object.keys(input).length===0' : `globalThis.Object.keys(input).every((key)=>${isEvaluated})`))}${effectErrorPart(strictExtrasMessage ?? errorMessage)})`
    : extraSchema !== undefined
      ? `Schema.makeFilter((input)=>${keysCheck((isEvaluated) => `${isEvaluated === undefined ? 'globalThis.Object.values(input).every((value)=>' : `globalThis.Object.entries(input).every(([key,value])=>${isEvaluated}||`}${takesValue(extraSchema)})`)}${effectErrorPart(extraMessage ?? errorMessage)})`
      : ''

  // v3.2: if/then/else conditional schema. Routed through a filter: when `if`
  // matches, the object must also satisfy `then`; otherwise `else`.
  const ifThenElseFilters = (() => {
    // A `false` branch is a schema too: one no value meets.
    if (schema.if === undefined) return []
    if (schema.then === undefined && schema.else === undefined) return []
    const isMet = takes(schema.if)
    const ifMessage = schema['x-if-message']
    const thenMessage = schema['x-then-message'] ?? ifMessage
    const elseMessage = schema['x-else-message'] ?? ifMessage
    const parts: string[] = []
    if (schema.then !== undefined) {
      const arg = thenMessage ? `,${effectError(thenMessage)}` : errorArg
      parts.push(`Schema.makeFilter((input)=>!${isMet}||${takes(schema.then)}${arg})`)
    }
    if (schema.else !== undefined) {
      const arg = elseMessage ? `,${effectError(elseMessage)}` : errorArg
      parts.push(`Schema.makeFilter((input)=>${isMet}||${takes(schema.else)}${arg})`)
    }
    return parts
  })()

  const checks = [
    minPropertiesFilter,
    maxPropertiesFilter,
    propertyNamesFilter(),
    ...patternPropertiesFilters(),
    requiredPresentFilter,
    unevaluatedKeysFilter,
    ...dependentRequiredFilters,
    ...dependentSchemasFilters,
    ...ifThenElseFilters,
  ].filter((a) => a !== '')

  const checked = checks.length > 0 ? `${partialBase}.check(${checks.join(',')})` : partialBase
  const objectExpr = checked
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  return isStringWireLocation(options?.paramIn) && hasInheritedName
    ? effectPreprocess([ownProperties('input')], objectExpr)
    : objectExpr
}
