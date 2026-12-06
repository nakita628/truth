import {
  hasCombinator,
  hasConditional,
  isObjectPrototypeProperty,
  isStringWireLocation,
  readsObjectKeys,
  readsRecordKeys,
} from '../../guard/index.js'
import { propertyEmitOptions } from '../../helper/parameter.js'
import { regexConstructor } from '../../helper/regex.js'
import {
  hasBranchKeys,
  evaluatedObjectKeysCheck,
  objectEvaluatedKeys,
  ownKeyCheck,
  propertyNamesKeyCheck,
  requiredKeysCheck,
  withoutShadowedUnevaluated,
} from '../../helper/unevaluated.js'
import type { EmitOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { makeOwnKey, zodError, zodErrorPart } from '../../utils/index.js'
import { nestedIssueMessageWrap, zod } from './zod.js'

/** The undeclared keys the object drops from its output before a check reads it (#130). */
const STRIPPED_KEYS = ['__proto__']

/**
 * A refine that enumerates an object's keys, read on the raw input ahead of the object, which
 * strips `__proto__` before a refine on its output could see it (#130). A value that is not
 * an object passes, for the object to refuse.
 */
function keysRefine(body: string, errorArg: string) {
  return `.refine((raw)=>typeof raw!=="object"||raw===null||((val:Record<string,unknown>)=>${body})(raw as Record<string,unknown>)${errorArg})`
}

/** `base` with the raw key refines ahead of it (`keysRefine`), and `parsed` after it. */
function withRawKeys(base: string, raw: string, parsed: string) {
  return raw === '' ? `${base}${parsed}` : `z.unknown()${raw}.pipe(${base}${parsed})`
}

/**
 * A parameter object answers an `Object.prototype` name it was not sent with the inherited
 * member. Copied onto a null-prototype object, it holds only what the request carried.
 */
const OWN_PROPERTIES_PREPROCESS =
  '(val)=>(typeof val==="object"&&val!==null&&!Array.isArray(val)?Object.assign(Object.create(null),val):val)'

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
  const schema = withoutShadowedUnevaluated(input)
  if (hasCombinator(schema)) return zod(schema, rootName, isZod, options)

  const errorMessage = schema['x-error-message']
  const errorArg = zodErrorPart(errorMessage)
  // v3.0: 1 keyword = 1 message
  const minPropsMessage = schema['x-minProperties-message']
  const minErrorArg = zodErrorPart(minPropsMessage)
  const maxPropsMessage = schema['x-maxProperties-message']
  const maxErrorArg = zodErrorPart(maxPropsMessage)
  const patternPropsMessage = schema['x-patternProperties-message']
  const patternErrorArg = zodErrorPart(patternPropsMessage)
  const propNamesMessage = schema['x-propertyNames-message']
  const propNamesErrorArg = zodErrorPart(propNamesMessage)
  const propertyNamesCheck = propertyNamesKeyCheck(schema.propertyNames, 'val')
  const propertyNamesRefine =
    propertyNamesCheck === undefined ? '' : keysRefine(propertyNamesCheck, propNamesErrorArg)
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
    const record = `z.record(z.string(),${zod(schema.additionalProperties, rootName, isZod, options)})`
    return withRawKeys(record, propertyNamesRefine, '')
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
    return schema.additionalProperties === true ? 'z.looseObject({})' : 'z.object({})'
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
  const props = Object.entries(properties)
    .map(([key, propSchema]) => {
      const parsed = zod(
        propSchema,
        rootName,
        isZod,
        propertyEmitOptions(key, propSchema, options) ?? options,
      )
      if (!parsed) return null
      const safeKey = makeOwnKey(key)
      return `${safeKey}:${parsed}${required.has(key) ? '' : '.exactOptional()'}`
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
      ? `,{error:(issue)=>issue.code==='unrecognized_keys'?${JSON.stringify(strictMessage)}:${errorMessage ? JSON.stringify(errorMessage) : 'undefined'}}`
      : ''

  const rawBase = `z.${objectType}({${props.join(',')}}${objectParams})`
  const propsMessage = schema['x-properties-message']
  const partialBase = propsMessage ? nestedIssueMessageWrap(rawBase, propsMessage) : rawBase

  const minProperties =
    typeof schema.minProperties === 'number'
      ? keysRefine(`Object.keys(val).length>=${schema.minProperties}`, minErrorArg)
      : ''
  const maxProperties =
    typeof schema.maxProperties === 'number'
      ? keysRefine(`Object.keys(val).length<=${schema.maxProperties}`, maxErrorArg)
      : ''
  const patternProperties = schema.patternProperties
    ? Object.entries(schema.patternProperties)
        .map(([pattern, propSchema]) => {
          const z = zod(propSchema, rootName, isZod, options)
          return keysRefine(
            `Object.entries(val).every(([key,value])=>!${regexConstructor(pattern)}.test(key)||${z}.safeParse(value).success)`,
            patternErrorArg,
          )
        })
        .join('')
    : ''
  const dependentRequired = schema.dependentRequired
    ? Object.entries(schema.dependentRequired)
        // An empty list always holds.
        .filter(([, deps]) => deps.length > 0)
        .map(([key, deps]) => {
          const depsCheck = deps
            .map((dependency) => ownKeyCheck('val', dependency, STRIPPED_KEYS))
            .join('&&')
          return `.refine((val)=>!${ownKeyCheck('val', key, STRIPPED_KEYS)}||(${depsCheck})${depReqErrorArg})`
        })
        .join('')
    : ''
  // v3.0: dependentSchemas — sub-schema validation when dependency key present.
  // Uses its own x-dependentSchemas-message (distinct from x-dependentRequired-message).
  const dependentSchemas = schema.dependentSchemas
    ? Object.entries(schema.dependentSchemas)
        .map(([key, subSchema]) => {
          const subZod = zod(subSchema, rootName, isZod, options)
          return `.refine((val)=>!${ownKeyCheck('val', key, STRIPPED_KEYS)}||${subZod}.safeParse(val).success${depSchErrorArg})`
        })
        .join('')
    : ''

  const ifThenElse = (() => {
    if (!schema.if) return ''
    const ifS = zod(schema.if, rootName, isZod, options)
    const thenS = schema.then ? zod(schema.then, rootName, isZod, options) : undefined
    const elseS = schema.else ? zod(schema.else, rootName, isZod, options) : undefined
    if (!thenS && !elseS) return ''
    const ifMessage = schema['x-if-message']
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

  const requiredPresent =
    undeclaredRequired.length > 0
      ? `.refine((val)=>${requiredKeysCheck('val', undeclaredRequired, STRIPPED_KEYS)}${errorArg})`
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
    ? keysRefine(
        keysCheck((isEvaluated) =>
          isEvaluated === undefined
            ? 'Object.keys(val).length===0'
            : `Object.keys(val).every((key)=>${isEvaluated})`,
        ),
        zodErrorPart(strictMessage ?? errorMessage),
      )
    : extraSchema !== undefined
      ? keysRefine(
          keysCheck(
            (isEvaluated) =>
              `${isEvaluated === undefined ? 'Object.values(val).every((value)=>' : `Object.entries(val).every(([key,value])=>${isEvaluated}||`}${zod(extraSchema, rootName, isZod, options)}.safeParse(value).success)`,
          ),
          zodErrorPart(extraMessage ?? errorMessage),
        )
      : ''
  const objectExpr = withRawKeys(
    partialBase,
    `${minProperties}${maxProperties}${propertyNamesRefine}${patternProperties}${unevaluatedKeys}`,
    `${requiredPresent}${dependentRequired}${dependentSchemas}${ifThenElse}`,
  )
  const hasInheritedName = Object.keys(properties).some(isObjectPrototypeProperty)
  return isStringWireLocation(options?.paramIn) && hasInheritedName
    ? `z.preprocess(${OWN_PROPERTIES_PREPROCESS},${objectExpr})`
    : objectExpr
}
