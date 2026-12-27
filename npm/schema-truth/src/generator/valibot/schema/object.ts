import {
  hasCombinator,
  hasConditional,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../../guard/index.js'
import {
  onBigints,
  onReadValue,
  hasBranchKeys,
  isOptionalByKeptDefault,
  evaluatedObjectKeysCheck,
  isInheritedName,
  isReadKey,
  objectEvaluatedKeys,
  ownProperties,
  propertyEmitOptions,
  ownKeyCheck,
  propertyNamesKeyCheck,
  readDependentRequired,
  requiredKeysCheck,
  requiredMessageOf,
  withoutShadowedUnevaluated,
  issueMessageExpression,
  makeOwnKey,
  valibotError,
  valibotErrorPart,
} from '../../../helper/index.js'
import { withRegex } from '../../../helper/regex.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { valibot } from './valibot.js'

/**
 * Generate a Valibot object schema for a JSON Schema object node.
 *
 * Dispatches `additionalProperties` to `v.looseObject` (true), `v.strictObject`
 * (false), `v.record` (Schema), or default `v.object`. Combinators
 * (oneOf/anyOf/allOf/not) delegate to the main `valibot` entry. JSON Schema
 * 2020-12 keywords (`minProperties`, `maxProperties`, `propertyNames`,
 * `patternProperties`, `dependentRequired`) are emitted as `v.check(...)`
 * actions composed via `v.pipe(...)`.
 *
 * NOTE: `v.pipe(base, v.readonly())` is appended by the dispatcher
 * (`valibot.ts:readonly`), so this function does NOT add it itself.
 */
export function object(
  input: JSONSchema,
  rootName: string,
  isValibot: boolean,
  options?: EmitOptions,
) {
  /**
   * The undeclared keys, other than `__proto__`, that the object drops from its output before
   * a check reads it (#130). A keyword that waits on one declares it, so it is kept (#314).
   */
  const STRIPPED_KEYS = ['constructor', 'prototype'] as const

  /**
   * The value of a property named like an `Object.prototype` member, as an own key holds it:
   * `v.object()` tests `key in input`, so an object that was not sent the key answers the
   * inherited function, which no JSON value is. It is read as a key that is not there (#281).
   */
  const OWN_VALUE = "(input)=>typeof input==='function'?undefined:input"

  /**
   * The message of an object whose required keys carry messages of their own (`keys`): a key's
   * message for the issue of its missing key, whose `expected` valibot writes as the key in
   * quotes. Any other issue of the object takes `fallback`, the message the object had, or the
   * one valibot gives it without one: its specific, schema and global messages, then its own.
   */
  function keyMessages(
    keys: readonly (readonly [key: string, message: string])[],
    objectKind: string,
    fallback: string | undefined,
  ) {
    const cases = keys
      .map(
        ([key, message]) =>
          `if(issue.expected===${JSON.stringify(`"${key}"`)})return ${issueMessageExpression(message)};`,
      )
      .join('')
    const rest =
      fallback === undefined
        ? `const message=v.getSpecificMessage(v.${objectKind},issue.lang)??v.getSchemaMessage(issue.lang)??v.getGlobalMessage(issue.lang);return message===undefined?issue.message:typeof message==='function'?message(issue):message`
        : `return ${issueMessageExpression(fallback)}`
    return `(issue)=>{${cases}${rest}}`
  }

  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return valibot(schema, rootName, isValibot, options)

  /** A schema that checks a value the object has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema) {
    const [member, memberOptions] = onReadValue(
      onBigints(schemaOfValue, schema, options?.definitions),
      options,
    )
    return valibot(member, rootName, isValibot, memberOptions)
  }

  const errorMessage = schema['x-error-message']
  const errorArg = valibotErrorPart(errorMessage)
  const minimumMessage = schema['x-minProperties-message'] ?? errorMessage
  const minErrorArg = valibotErrorPart(minimumMessage)
  const maximumMessage = schema['x-maxProperties-message'] ?? errorMessage
  const maxErrorArg = valibotErrorPart(maximumMessage)
  // v3.0: 1 keyword = 1 message
  const patternPropsMessage = schema['x-patternProperties-message'] ?? errorMessage
  const patternErrorArg = valibotErrorPart(patternPropsMessage)
  const propNamesMessage = schema['x-propertyNames-message'] ?? errorMessage
  const propNamesErrorArg = valibotErrorPart(propNamesMessage)
  const depReqMessage = schema['x-dependentRequired-message']
  const depReqErrorArg = depReqMessage ? `,${valibotError(depReqMessage)}` : errorArg
  const depSchMessage = schema['x-dependentSchemas-message']
  const depSchErrorArg = depSchMessage ? `,${valibotError(depSchMessage)}` : errorArg
  // x-additionalProperties-message / x-unevaluatedProperties-message both
  // attach to the strictObject "extra key" rejection. Specific keyword takes
  // precedence (additionalProperties > unevaluatedProperties).
  const addlPropsMessage = schema['x-additionalProperties-message']
  const unevalPropsMessage =
    schema.unevaluatedProperties === false ? schema['x-unevaluatedProperties-message'] : undefined
  const strictExtrasMessage = addlPropsMessage ?? unevalPropsMessage

  const propertyNamesCheck = () => {
    const check = propertyNamesKeyCheck(schema.propertyNames, 'input')
    return check === undefined ? '' : `v.check((input)=>${check}${propNamesErrorArg})`
  }

  const patternPropertiesChecks = () =>
    schema.patternProperties
      ? Object.entries(schema.patternProperties).map(([pattern, propSchema]) => {
          const s = valibot(propSchema, rootName, isValibot, options)
          return `v.check((input)=>${withRegex(pattern, (re) => `globalThis.Object.entries(input).every(([key,value])=>!${re}.test(key)||v.safeParse(${s},value).success)`)}${patternErrorArg})`
        })
      : []

  // ── additionalProperties: schema → v.record(...) + propertyNames ──
  // With `properties` or patterns beside it, `additionalProperties` covers only the keys
  // they leave, handled with them below.
  if (
    typeof schema.additionalProperties === 'object' &&
    schema.properties === undefined &&
    !readsRecordKeys(schema)
  ) {
    const record = `v.record(v.string(),${valibot(schema.additionalProperties, rootName, isValibot, options)}${errorArg})`
    const actions = [propertyNamesCheck()].filter((a) => a !== '')
    return actions.length > 0 ? `v.pipe(${record},${actions.join(',')})` : record
  }

  const properties = schema.properties ?? {}
  // A required key no property declares only has to be present.
  const undeclaredRequired = (schema.required ?? []).filter(
    (key) => !Object.hasOwn(properties, key),
  )
  // The keys the key check counts as evaluated, branch by branch.
  const evaluatedKeys = objectEvaluatedKeys(schema, options?.definitions, isOptionalByKeptDefault)
  const unevaluated = schema.unevaluatedProperties
  const closed = schema.additionalProperties === false || unevaluated === false
  // A key outside `properties` is still allowed when a pattern, a schema or a branch
  // (`if` / `then` / `else`, `dependentSchemas`) covers it, so the object cannot simply
  // reject undeclared keys.
  const closedByCheck =
    closed && (schema.patternProperties !== undefined || hasBranchKeys(evaluatedKeys))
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
  // With no `properties`, an object no keyword reads the keys of is any object, open or not,
  // and one only patterns read is a record they check.
  const { patternProperties: _patterns, ...withoutPatterns } = schema
  if (!schema.properties && !readsObjectKeys(withoutPatterns)) {
    if (schema.patternProperties) {
      const record = `v.record(v.string(),v.unknown()${errorArg})`
      const actions = patternPropertiesChecks().filter((a) => a !== '')
      return actions.length > 0 ? `v.pipe(${record},${actions.join(',')})` : record
    }
    return `v.${schema.additionalProperties === true ? 'looseObject' : 'object'}({}${errorArg})`
  }

  // `v.object()` drops the keys it does not declare before a check sees the value, so a
  // keyword that reads those keys needs the object to keep them.
  const readsUndeclaredKeys =
    hasConditional(schema) ||
    schema.patternProperties !== undefined ||
    schema.propertyNames !== undefined ||
    schema.minProperties !== undefined ||
    schema.maxProperties !== undefined ||
    schema.dependentRequired !== undefined ||
    schema.dependentSchemas !== undefined ||
    undeclaredRequired.length > 0 ||
    extraSchema !== undefined ||
    closedByCheck
  const objectKind =
    schema.additionalProperties === true
      ? 'looseObject'
      : closed && !closedByCheck
        ? 'strictObject'
        : readsUndeclaredKeys
          ? 'looseObject'
          : 'object'
  const required = new Set(schema.required)
  // On the string wire the whole object is copied to its own keys instead (below).
  const readsOwnValue = (key: string) =>
    isInheritedName(key) && !isStringWireLocation(options?.paramIn)
  // A key the object would drop that a keyword waits on (`required`, `dependentRequired`,
  // `dependentSchemas`) is declared with any value, so the check finds it in the output.
  const dependencies = readDependentRequired(schema.dependentRequired)
  const waited = new Set([
    ...undeclaredRequired,
    ...dependencies.map(([key]) => key),
    ...dependencies.flatMap(([, deps]) => deps),
    ...Object.keys(schema.dependentSchemas ?? {}),
  ])
  const waitedKeys = STRIPPED_KEYS.filter(
    (key) => waited.has(key) && !Object.hasOwn(properties, key),
  )
  const waitedEntries = waitedKeys.map((key) =>
    readsOwnValue(key)
      ? `${key}:v.optional(v.pipe(v.unknown(),v.transform(${OWN_VALUE})))`
      : `${key}:v.optional(v.unknown())`,
  )
  // An optional own-read key that was not sent is read as `undefined`, and taken out of the
  // output again before a check counts the keys.
  const absentKeys = [
    ...Object.entries(properties)
      .filter(
        ([key, propSchema]) =>
          readsOwnValue(key) &&
          !required.has(key) &&
          !isOptionalByKeptDefault(propSchema, options?.definitions),
      )
      .map(([key]) => key),
    ...waitedKeys.filter(readsOwnValue),
  ].map((key) => JSON.stringify(key))
  const withoutAbsent =
    absentKeys.length === 0
      ? ''
      : `v.transform((input)=>{${absentKeys.map((key) => `if(input[${key}]===undefined)delete input[${key}];`).join('')}return input})`
  // `v.object` copies each entry with a plain assignment, so a `__proto__` entry would let
  // the input set the output's prototype. It is left out, unchecked, as before (#248).
  const declaredProps = Object.entries(properties)
    .filter(([key]) => key !== '__proto__')
    .map(([key, propSchema]) => {
      const parsed = valibot(
        propSchema,
        rootName,
        isValibot,
        propertyEmitOptions(key, propSchema, options) ?? options,
      )
      if (!parsed) return null
      const safeKey = makeOwnKey(key)
      // A property with a default is already `v.optional(..., default)` from its own
      // emitter; wrapped again the default would never be reached.
      const isPresent =
        required.has(key) || isOptionalByKeptDefault(propSchema, options?.definitions)
      if (readsOwnValue(key)) {
        const own = `v.pipe(v.unknown(),v.transform(${OWN_VALUE}),${isPresent ? parsed : `v.optional(${parsed})`})`
        return isPresent ? `${safeKey}:${own}` : `${safeKey}:v.optional(${own})`
      }
      // An optional property may be left out, not set to `undefined`: JSON has no
      // `undefined`, so `v.exactOptional` (`a?: T`, as Zod's `.exactOptional()`) and not
      // `v.optional` (`a?: T | undefined`).
      return isPresent ? `${safeKey}:${parsed}` : `${safeKey}:v.exactOptional(${parsed})`
    })
    .filter((p) => p !== null)
  const props = [...declaredProps, ...waitedEntries]

  // The message of `v.strictObject` is that of every issue of the object, the one for an extra
  // key (`expected: 'never'`) included, so two messages are told apart by the issue.
  const strictMessage = objectKind === 'strictObject' ? strictExtrasMessage : undefined
  const objectMessage =
    strictMessage === undefined || errorMessage === undefined || strictMessage === errorMessage
      ? (strictMessage ?? errorMessage)
      : `(issue)=>issue.expected==='never'?${issueMessageExpression(strictMessage)}:${issueMessageExpression(errorMessage)}`
  // valibot reports a missing key with the message of the object, never with that of the
  // key's schema (#175): a required key's `x-required-message`, also one its `$ref` names, is
  // given to the object for the issue of that key. A key read from the object's own value, or
  // kept by a default, has no such issue.
  const requiredMessages = Object.entries(properties).flatMap(([key, propSchema]) => {
    if (
      key === '__proto__' ||
      !required.has(key) ||
      readsOwnValue(key) ||
      isOptionalByKeptDefault(propSchema, options?.definitions)
    ) {
      return []
    }
    const message = requiredMessageOf(propSchema, options?.definitions)
    return message === undefined ? [] : [[key, message] as const]
  })
  const messageArg =
    requiredMessages.length === 0
      ? valibotErrorPart(objectMessage)
      : `,${keyMessages(requiredMessages, objectKind, objectMessage)}`
  // Not `v.partial`, even when every key is optional: it wraps each entry in `v.optional`.
  const rawBase = `v.${objectKind}({${props.join(',')}}${messageArg})`
  const propsMessage = schema['x-properties-message']
  const partialBase = propsMessage
    ? (() => {
        const msgExpr = issueMessageExpression(propsMessage)
        return `v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(${rawBase},dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:${msgExpr},path:issue.path})}else{addIssue({message:issue.message})}}}}),${rawBase})`
      })()
    : rawBase

  const minPropertiesCheck =
    typeof schema.minProperties === 'number'
      ? `v.check((input)=>globalThis.Object.keys(input).length>=${schema.minProperties}${minErrorArg})`
      : ''
  const maxPropertiesCheck =
    typeof schema.maxProperties === 'number'
      ? `v.check((input)=>globalThis.Object.keys(input).length<=${schema.maxProperties}${maxErrorArg})`
      : ''
  const dependentRequiredChecks: readonly string[] = readDependentRequired(
    schema.dependentRequired,
  ).map(([key, deps]) => {
    const depsCheck = deps.map((dependency) => ownKeyCheck('input', dependency)).join('&&')
    return `v.check((input)=>!${ownKeyCheck('input', key)}||(${depsCheck})${depReqErrorArg})`
  })
  // v3.0: dependentSchemas
  const dependentSchemasChecks: readonly string[] = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas)
        .filter(([key]) => isReadKey(key))
        .map(([key, subSchema]) => {
          const s = readValue(subSchema)
          return `v.check((input)=>!${ownKeyCheck('input', key)}||v.safeParse(${s},input).success${depSchErrorArg})`
        })
    : []
  // Extras rejection is wired into `v.strictObject` directly via its second
  // argument (see `objectMessage` above). No separate check needed.
  const additionalPropertiesCheck = ''
  // v3.0: if/then/else (Draft-07+)
  const ifThenElseChecks = (() => {
    // A `false` branch is a schema too: one no value meets.
    if (schema.if === undefined) return []
    const ifSchema = readValue(schema.if)
    const thenSchema = schema.then === undefined ? undefined : readValue(schema.then)
    const elseSchema = schema.else === undefined ? undefined : readValue(schema.else)
    if (!thenSchema && !elseSchema) return []
    const ifMessage = schema['x-if-message'] ?? errorMessage
    const thenMessage = schema['x-then-message'] ?? ifMessage
    const elseMessage = schema['x-else-message'] ?? ifMessage
    const parts: string[] = []
    if (thenSchema) {
      const arg = valibotErrorPart(thenMessage)
      parts.push(
        `v.check((input)=>!v.safeParse(${ifSchema},input).success||v.safeParse(${thenSchema},input).success${arg})`,
      )
    }
    if (elseSchema) {
      const arg = valibotErrorPart(elseMessage)
      parts.push(
        `v.check((input)=>v.safeParse(${ifSchema},input).success||v.safeParse(${elseSchema},input).success${arg})`,
      )
    }
    return parts
  })()

  const readRequired = undeclaredRequired.filter(isReadKey)
  const requiredPresentCheck =
    readRequired.length > 0
      ? `v.check((input)=>${requiredKeysCheck('input', readRequired)}${errorArg})`
      : ''
  // A key no property names and no pattern matches: refused when the object is closed,
  // held to `unevaluatedProperties` when that is a schema.
  const conditionSchema = schema.if
  const keysCheck = (check: (isEvaluated: string | undefined) => string) =>
    evaluatedObjectKeysCheck(
      evaluatedKeys,
      'key',
      'input',
      () =>
        conditionSchema === undefined
          ? 'false'
          : `v.safeParse(${valibot(conditionSchema, rootName, isValibot, options)},input).success`,
      check,
    )
  const unevaluatedKeysCheck = closedByCheck
    ? `v.check((input)=>${keysCheck((isEvaluated) => (isEvaluated === undefined ? 'globalThis.Object.keys(input).length===0' : `globalThis.Object.keys(input).every((key)=>${isEvaluated})`))}${valibotErrorPart(strictExtrasMessage ?? errorMessage)})`
    : extraSchema !== undefined
      ? `v.check((input)=>${keysCheck((isEvaluated) => `${isEvaluated === undefined ? 'globalThis.Object.values(input).every((value)=>' : `globalThis.Object.entries(input).every(([key,value])=>${isEvaluated}||`}v.safeParse(${valibot(extraSchema, rootName, isValibot, options)},value).success)`)}${valibotErrorPart(extraMessage ?? errorMessage)})`
      : ''
  const actions = [
    withoutAbsent,
    minPropertiesCheck,
    maxPropertiesCheck,
    propertyNamesCheck(),
    ...patternPropertiesChecks(),
    requiredPresentCheck,
    unevaluatedKeysCheck,
    ...dependentRequiredChecks,
    ...dependentSchemasChecks,
    additionalPropertiesCheck,
    ...ifThenElseChecks,
  ].filter((a) => a !== '')

  const objectExpr =
    actions.length > 0 ? `v.pipe(${partialBase},${actions.join(',')})` : partialBase
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  return isStringWireLocation(options?.paramIn) && hasInheritedName
    ? `v.pipe(v.unknown(),v.transform(${ownProperties('input')}),${objectExpr})`
    : objectExpr
}
