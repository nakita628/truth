import {
  hasCombinator,
  hasConditional,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../guard/index.js'
import {
  hasBranchKeys,
  isOptionalByDefault,
  evaluatedObjectKeysCheck,
  objectEvaluatedKeys,
  ownProperties,
  propertyEmitOptions,
  ownKeyCheck,
  propertyNamesKeyCheck,
  requiredKeysCheck,
  withoutShadowedUnevaluated,
} from '../../helper/index.js'
import { regexConstructor } from '../../helper/regex.js'
import type { EmitOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import {
  issueMessageExpression,
  makeOwnKey,
  valibotError,
  valibotErrorPart,
} from '../../utils/index.js'
import { valibot } from './valibot.js'

/** The undeclared keys the object drops from its output before a check reads it (#130). */
const STRIPPED_KEYS = ['constructor', 'prototype', '__proto__']

/**
 * A check that enumerates an object's keys, read on the raw input ahead of the object, which
 * strips the `STRIPPED_KEYS` before a check on its output could see them (#130). A value
 * that is not an object passes, for the object to refuse.
 */
function rawKeysCheck(body: string, errorArg: string) {
  return `v.check((raw)=>typeof raw!=="object"||raw===null||((input:Record<string,unknown>)=>${body})(raw as Record<string,unknown>)${errorArg})`
}

/** `base` with the raw key checks ahead of it (`rawKeysCheck`), and `parsed` after it. */
function withRawKeys(base: string, raw: readonly string[], parsed: readonly string[]) {
  const before = raw.filter((a) => a !== '')
  const after = parsed.filter((a) => a !== '')
  if (before.length === 0) return after.length > 0 ? `v.pipe(${base},${after.join(',')})` : base
  return `v.pipe(v.unknown(),${[...before, base, ...after].join(',')})`
}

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
  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return valibot(schema, rootName, isValibot, options)

  const errorMessage = schema['x-error-message']
  const errorArg = valibotErrorPart(errorMessage)
  const minimumMessage = schema['x-minProperties-message']
  const minErrorArg = valibotErrorPart(minimumMessage)
  const maximumMessage = schema['x-maxProperties-message']
  const maxErrorArg = valibotErrorPart(maximumMessage)
  // v3.0: 1 keyword = 1 message
  const patternPropsMessage = schema['x-patternProperties-message']
  const patternErrorArg = valibotErrorPart(patternPropsMessage)
  const propNamesMessage = schema['x-propertyNames-message']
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
    return check === undefined ? '' : rawKeysCheck(check, propNamesErrorArg)
  }

  const patternPropertiesChecks = () =>
    schema.patternProperties
      ? Object.entries(schema.patternProperties).map(([pattern, propSchema]) => {
          const s = valibot(propSchema, rootName, isValibot, options)
          return rawKeysCheck(
            `Object.entries(input).every(([key,value])=>!${regexConstructor(pattern)}.test(key)||v.safeParse(${s},value).success)`,
            patternErrorArg,
          )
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
    const record = `v.record(v.string(),${valibot(schema.additionalProperties, rootName, isValibot, options)})`
    return withRawKeys(record, [propertyNamesCheck()], [])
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
      const record = `v.record(v.string(),v.unknown())`
      return withRawKeys(record, patternPropertiesChecks(), [])
    }
    return schema.additionalProperties === true ? 'v.looseObject({})' : 'v.object({})'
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
  // A property with a default is already `v.optional(..., default)` from its own emitter;
  // wrapped in a second `v.optional()` the default would never be reached.
  const hasOwnDefault = Object.values(properties).some((propSchema) =>
    isOptionalByDefault(propSchema, options?.definitions),
  )
  // `v.object` copies each entry with a plain assignment, so a `__proto__` entry would let
  // the input set the output's prototype. It is left out, unchecked, as before (#248).
  const props = Object.entries(properties)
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
      return required.has(key) || isOptionalByDefault(propSchema, options?.definitions)
        ? `${safeKey}:${parsed}`
        : `${safeKey}:v.optional(${parsed})`
    })
    .filter((p) => p !== null)

  // `v.strictObject(entries, message)` surfaces the custom message on extras.
  const strictMessageArg =
    objectKind === 'strictObject' ? valibotErrorPart(strictExtrasMessage) : ''
  const rawBase =
    required.size === 0 && !hasOwnDefault && props.every((p) => p.includes('v.optional('))
      ? `v.partial(v.${objectKind}({${props
          .map((p) => p.replace(/^(.+?):v\.optional\((.+)\)$/u, '$1:$2'))
          .join(',')}}${strictMessageArg}))`
      : `v.${objectKind}({${props.join(',')}}${strictMessageArg})`
  const propsMessage = schema['x-properties-message']
  const partialBase = propsMessage
    ? (() => {
        const msgExpr = issueMessageExpression(propsMessage)
        return `v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(${rawBase},dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:${msgExpr},path:issue.path})}else{addIssue({message:issue.message})}}}}),${rawBase})`
      })()
    : rawBase

  const minPropertiesCheck =
    typeof schema.minProperties === 'number'
      ? rawKeysCheck(`Object.keys(input).length>=${schema.minProperties}`, minErrorArg)
      : ''
  const maxPropertiesCheck =
    typeof schema.maxProperties === 'number'
      ? rawKeysCheck(`Object.keys(input).length<=${schema.maxProperties}`, maxErrorArg)
      : ''
  const dependentRequiredChecks: readonly string[] = schema.dependentRequired
    ? Object.entries(schema.dependentRequired)
        // An empty list always holds.
        .filter(([, deps]) => deps.length > 0)
        .map(([key, deps]) => {
          const depsCheck = deps
            .map((dependency) => ownKeyCheck('input', dependency, STRIPPED_KEYS))
            .join('&&')
          return `v.check((input)=>!${ownKeyCheck('input', key, STRIPPED_KEYS)}||(${depsCheck})${depReqErrorArg})`
        })
    : []
  // v3.0: dependentSchemas
  const dependentSchemasChecks: readonly string[] = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas).map(([key, subSchema]) => {
        const s = valibot(subSchema, rootName, isValibot, options)
        return `v.check((input)=>!${ownKeyCheck('input', key, STRIPPED_KEYS)}||v.safeParse(${s},input).success${depSchErrorArg})`
      })
    : []
  // Extras rejection is wired into `v.strictObject` directly via its second
  // argument (see `strictMessageArg` above). No separate check needed.
  const additionalPropertiesCheck = ''
  // v3.0: if/then/else (Draft-07+)
  const ifThenElseChecks = (() => {
    if (!schema.if) return []
    const ifSchema = valibot(schema.if, rootName, isValibot, options)
    const thenSchema = schema.then ? valibot(schema.then, rootName, isValibot, options) : undefined
    const elseSchema = schema.else ? valibot(schema.else, rootName, isValibot, options) : undefined
    if (!thenSchema && !elseSchema) return []
    const ifMessage = schema['x-if-message']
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

  const requiredPresentCheck =
    undeclaredRequired.length > 0
      ? `v.check((input)=>${requiredKeysCheck('input', undeclaredRequired, STRIPPED_KEYS)}${errorArg})`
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
    ? rawKeysCheck(
        keysCheck((isEvaluated) =>
          isEvaluated === undefined
            ? 'Object.keys(input).length===0'
            : `Object.keys(input).every((key)=>${isEvaluated})`,
        ),
        valibotErrorPart(strictExtrasMessage ?? errorMessage),
      )
    : extraSchema !== undefined
      ? rawKeysCheck(
          keysCheck(
            (isEvaluated) =>
              `${isEvaluated === undefined ? 'Object.values(input).every((value)=>' : `Object.entries(input).every(([key,value])=>${isEvaluated}||`}v.safeParse(${valibot(extraSchema, rootName, isValibot, options)},value).success)`,
          ),
          valibotErrorPart(extraMessage ?? errorMessage),
        )
      : ''
  const objectExpr = withRawKeys(
    partialBase,
    [
      minPropertiesCheck,
      maxPropertiesCheck,
      propertyNamesCheck(),
      ...patternPropertiesChecks(),
      unevaluatedKeysCheck,
    ],
    [
      requiredPresentCheck,
      ...dependentRequiredChecks,
      ...dependentSchemasChecks,
      additionalPropertiesCheck,
      ...ifThenElseChecks,
    ],
  )
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  return isStringWireLocation(options?.paramIn) && hasInheritedName
    ? `v.pipe(v.unknown(),v.transform(${ownProperties('input')}),${objectExpr})`
    : objectExpr
}
