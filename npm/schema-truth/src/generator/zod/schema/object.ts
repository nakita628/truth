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
  makeOwnKey,
  nestedIssueMessageWrap,
  refTarget,
  walkSchema,
  zodError,
  zodErrorPart,
  zodIssueCheck,
  issueMessageExpression,
} from '../../../helper/index.js'
import { propertyEmitOptions } from '../../../helper/parameter.js'
import { withRegex } from '../../../helper/regex.js'
import {
  hasBranchKeys,
  evaluatedObjectKeysCheck,
  isInheritedName,
  isReadKey,
  objectEvaluatedKeys,
  ownKeyCheck,
  propertyNamesKeyCheck,
  readDependentRequired,
  requiredKeysCheck,
  withoutShadowedUnevaluated,
} from '../../../helper/unevaluated.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { zod } from './zod.js'

/**
 * Generate a Zod object schema for a JSON Schema object node.
 *
 * Dispatches `additionalProperties` to `z.looseObject` (true), `z.strictObject`
 * (false), `z.record` (Schema), or default `z.object`. Combinators
 * (oneOf/anyOf/allOf/not) delegate to the main `zod` entry. JSON Schema 2020-12
 * keywords (`minProperties`, `maxProperties`, `propertyNames`,
 * `patternProperties`, `dependentRequired`) are emitted as `.refine(...)`
 * chains.
 */
export function object(input: JSONSchema, rootName: string, isZod: boolean, options?: EmitOptions) {
  /**
   * The value of a property named like an `Object.prototype` member, as an own key holds it:
   * `z.object()` tests `key in input`, so an object that was not sent the key answers the
   * inherited function, which no JSON value is. It is read as a key that is not there (#281).
   */
  const OWN_VALUE = "(val)=>typeof val==='function'?undefined:val"

  /**
   * A parameter object answers an `Object.prototype` name it was not sent with the inherited
   * member. Copied onto a null-prototype object, it holds only what the request carried.
   */
  const OWN_PROPERTIES_PREPROCESS =
    '(val)=>(typeof val==="object"&&val!==null&&!globalThis.Array.isArray(val)?globalThis.Object.assign(globalThis.Object.create(null),val):val)'

  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return zod(schema, rootName, isZod, options)

  /** A schema that checks a value the object has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema) {
    const [member, memberOptions] = onReadValue(
      onBigints(schemaOfValue, schema, options?.definitions),
      options,
    )
    return zod(member, rootName, isZod, memberOptions)
  }

  const errorMessage = schema['x-error-message']
  const errorArg = zodErrorPart(errorMessage)
  // v3.0: 1 keyword = 1 message
  const minPropsMessage = schema['x-minProperties-message'] ?? errorMessage
  const minErrorArg = zodErrorPart(minPropsMessage)
  const maxPropsMessage = schema['x-maxProperties-message'] ?? errorMessage
  const maxErrorArg = zodErrorPart(maxPropsMessage)
  const patternPropsMessage = schema['x-patternProperties-message'] ?? errorMessage
  const patternErrorArg = zodErrorPart(patternPropsMessage)
  const propNamesMessage = schema['x-propertyNames-message'] ?? errorMessage
  const propNamesErrorArg = zodErrorPart(propNamesMessage)
  const propertyNamesCheck = propertyNamesKeyCheck(schema.propertyNames, 'val')
  const propertyNamesRefine =
    propertyNamesCheck === undefined
      ? ''
      : `.refine((val)=>${propertyNamesCheck}${propNamesErrorArg})`
  const depReqMessage = schema['x-dependentRequired-message']
  const depReqErrorArg = depReqMessage ? `,${zodError(depReqMessage)}` : errorArg
  const depSchMessage = schema['x-dependentSchemas-message']
  const depSchErrorArg = depSchMessage ? `,${zodError(depSchMessage)}` : errorArg
  // JSON Schema 2020-12 §11.4: outside compositions, `unevaluatedProperties`
  // reduces to `additionalProperties`. The message rides through the
  // strictObject `unrecognized_keys` error param (see `strictMessage` below).

  // ── additionalProperties: schema → z.record(...) + propertyNames ──
  // NOTE: `.readonly()` is appended by the dispatcher (`zod.ts:readonly`),
  // so this function does NOT add `.readonly()` itself.
  // With `properties` or patterns beside it, `additionalProperties` covers only the keys
  // they leave, handled with them below.
  if (
    typeof schema.additionalProperties === 'object' &&
    schema.properties === undefined &&
    !readsRecordKeys(schema)
  ) {
    const record = `z.record(z.string(),${zod(schema.additionalProperties, rootName, isZod, options)}${errorArg})`
    return `${record}${propertyNamesRefine}`
  }

  const properties = schema.properties ?? {}
  // A required key no property declares only has to be present.
  const undeclaredRequired = (schema.required ?? []).filter(
    (key) => !Object.hasOwn(properties, key),
  )
  // The keys the check below counts as evaluated, branch by branch.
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
  // With no `properties`, an object no keyword reads the keys of is any object, open or not.
  if (!schema.properties && !readsObjectKeys(schema)) {
    return `z.${schema.additionalProperties === true ? 'looseObject' : 'object'}({}${errorArg})`
  }

  // `z.object()` strips the keys it does not declare before a refine sees the value, so a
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
  const objectType =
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
  // An optional one that was not sent is read as `undefined`, and taken out of the output
  // again before a check counts the keys.
  const absentKeys = Object.entries(properties)
    .filter(
      ([key, propSchema]) =>
        readsOwnValue(key) && !required.has(key) && propSchema.default === undefined,
    )
    .map(([key]) => JSON.stringify(key))
  const withoutAbsent =
    absentKeys.length === 0
      ? ''
      : `.overwrite((val)=>{${absentKeys.map((key) => `if(val[${key}]===undefined)delete val[${key}];`).join('')}return val})`
  // A property that reaches a name declared after it is a getter, the form Zod reads a
  // recursive object in: the name is read once every declaration is made. The cycle of an
  // OpenAPI component is the host's to close, as oas-truth does for the components it
  // declares, so there the reference stays a `z.lazy` the host reads.
  const cyclicRefs =
    options?.deferred === true || options?.openapi === true ? undefined : options?.cyclicRefs
  const isGetter = (propSchema: JSONSchema) =>
    cyclicRefs !== undefined &&
    [...walkSchema(propSchema)].some((node) => {
      if (typeof node.$ref !== 'string') return false
      const target = refTarget(node.$ref, rootName, isZod, options)
      return target.kind === 'lazy' && cyclicRefs.has(target.name)
    })
  const props = Object.entries(properties)
    .map(([key, propSchema]) => {
      const getter = isGetter(propSchema)
      const propOptions = propertyEmitOptions(key, propSchema, options) ?? options
      const parsed = zod(
        propSchema,
        rootName,
        isZod,
        getter ? { ...propOptions, deferred: true } : propOptions,
      )
      if (!parsed) return null
      const safeKey = makeOwnKey(key)
      const member = (value: string) =>
        getter ? `get ${safeKey}(){return ${value}}` : `${safeKey}:${value}`
      if (readsOwnValue(key)) {
        // A default fills a key that is not there; otherwise an optional one stays out.
        const optional = required.has(key) || propSchema.default !== undefined ? '' : '.optional()'
        return member(`z.preprocess(${OWN_VALUE},${parsed}${optional})`)
      }
      return member(`${parsed}${required.has(key) ? '' : '.exactOptional()'}`)
    })
    .filter((v) => v !== null)
  // x-additionalProperties-message / x-unevaluatedProperties-message both
  // attach to the `unrecognized_keys` issue (only meaningful for strictObject).
  // Specific keyword takes precedence: additionalProperties > unevaluatedProperties.
  const addlPropsMessage = schema['x-additionalProperties-message']
  const strictMessage =
    addlPropsMessage ??
    (schema.unevaluatedProperties === false ? schema['x-unevaluatedProperties-message'] : undefined)
  const objectParams =
    objectType === 'strictObject' && strictMessage
      ? `,{error:(issue)=>issue.code==='unrecognized_keys'?${issueMessageExpression(strictMessage)}:${errorMessage ? issueMessageExpression(errorMessage) : 'undefined'}}`
      : errorArg

  const rawBase = `z.${objectType}({${props.join(',')}}${objectParams})${withoutAbsent}`
  const propsMessage = schema['x-properties-message']
  const partialBase = propsMessage ? nestedIssueMessageWrap(rawBase, propsMessage) : rawBase

  /** The check of a number of keys, with the issue Zod reports for a size out of bounds. */
  const sizeCheck = (bound: 'minimum' | 'maximum', size: number, messageArg: string) => {
    const predicate = `globalThis.Object.keys(val).length${bound === 'minimum' ? '>=' : '<='}${size}`
    if (messageArg !== '') return `.refine((val)=>${predicate}${messageArg})`
    const code = bound === 'minimum' ? 'too_small' : 'too_big'
    return zodIssueCheck(
      predicate,
      `code:'${code}',origin:'object',${bound}:${size},inclusive:true`,
    )
  }

  const minProperties =
    typeof schema.minProperties === 'number'
      ? sizeCheck('minimum', schema.minProperties, minErrorArg)
      : ''
  const maxProperties =
    typeof schema.maxProperties === 'number'
      ? sizeCheck('maximum', schema.maxProperties, maxErrorArg)
      : ''
  const patternProperties = schema.patternProperties
    ? Object.entries(schema.patternProperties)
        .map(([pattern, propSchema]) => {
          const z = zod(propSchema, rootName, isZod, options)
          return `.refine((val)=>${withRegex(pattern, (re) => `globalThis.Object.entries(val).every(([key,value])=>!${re}.test(key)||${z}.safeParse(value).success)`)}${patternErrorArg})`
        })
        .join('')
    : ''
  const dependentRequired = schema.dependentRequired
    ? readDependentRequired(schema.dependentRequired)
        .map(([key, deps]) => {
          const depsCheck = deps.map((dependency) => ownKeyCheck('val', dependency)).join('&&')
          return `.refine((val)=>!${ownKeyCheck('val', key)}||(${depsCheck})${depReqErrorArg})`
        })
        .join('')
    : ''
  // v3.0: dependentSchemas — sub-schema validation when dependency key present.
  // Uses its own x-dependentSchemas-message (distinct from x-dependentRequired-message).
  const dependentSchemas = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas)
        .filter(([key]) => isReadKey(key))
        .map(([key, subSchema]) => {
          const subZod = readValue(subSchema)
          return `.refine((val)=>!${ownKeyCheck('val', key)}||${subZod}.safeParse(val).success${depSchErrorArg})`
        })
        .join('')
    : ''

  const ifThenElse = (() => {
    // A `false` branch is a schema too: one no value meets.
    if (schema.if === undefined) return ''
    const ifS = readValue(schema.if)
    const thenS = schema.then === undefined ? undefined : readValue(schema.then)
    const elseS = schema.else === undefined ? undefined : readValue(schema.else)
    if (!thenS && !elseS) return ''
    const ifMessage = schema['x-if-message'] ?? errorMessage
    const thenMessage = schema['x-then-message'] ?? ifMessage
    const elseMessage = schema['x-else-message'] ?? ifMessage
    const parts: string[] = []
    if (thenS) {
      const arg = zodErrorPart(thenMessage)
      parts.push(
        `.refine((val)=>!${ifS}.safeParse(val).success||${thenS}.safeParse(val).success${arg})`,
      )
    }
    if (elseS) {
      const arg = zodErrorPart(elseMessage)
      parts.push(
        `.refine((val)=>${ifS}.safeParse(val).success||${elseS}.safeParse(val).success${arg})`,
      )
    }
    return parts.join('')
  })()

  const readRequired = undeclaredRequired.filter(isReadKey)
  const requiredPresent =
    readRequired.length > 0
      ? `.refine((val)=>${requiredKeysCheck('val', readRequired)}${errorArg})`
      : ''
  // A key no property names and no pattern matches: refused when the object is closed,
  // held to `unevaluatedProperties` when that is a schema.
  const conditionSchema = schema.if
  const keysCheck = (check: (isEvaluated: string | undefined) => string) =>
    evaluatedObjectKeysCheck(
      evaluatedKeys,
      'key',
      'val',
      () =>
        conditionSchema === undefined
          ? 'false'
          : `${zod(conditionSchema, rootName, isZod, options)}.safeParse(val).success`,
      check,
    )
  const unevaluatedKeys = closedByCheck
    ? `.refine((val)=>${keysCheck((isEvaluated) => (isEvaluated === undefined ? 'globalThis.Object.keys(val).length===0' : `globalThis.Object.keys(val).every((key)=>${isEvaluated})`))}${zodErrorPart(strictMessage ?? errorMessage)})`
    : extraSchema !== undefined
      ? `.refine((val)=>${keysCheck((isEvaluated) => `${isEvaluated === undefined ? 'globalThis.Object.values(val).every((value)=>' : `globalThis.Object.entries(val).every(([key,value])=>${isEvaluated}||`}${zod(extraSchema, rootName, isZod, options)}.safeParse(value).success)`)}${zodErrorPart(extraMessage ?? errorMessage)})`
      : ''
  const objectExpr = `${partialBase}${minProperties}${maxProperties}${propertyNamesRefine}${patternProperties}${requiredPresent}${unevaluatedKeys}${dependentRequired}${dependentSchemas}${ifThenElse}`
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  return isStringWireLocation(options?.paramIn) && hasInheritedName
    ? `z.preprocess(${OWN_PROPERTIES_PREPROCESS},${objectExpr})`
    : objectExpr
}
