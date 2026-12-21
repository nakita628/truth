import { DEFAULT_ROOT_NAME } from '../../constants/index.js'
import {
  isDefaultOnlyMember,
  isFalseSchema,
  isNullTypeMember,
  isNullable,
  isPrimitive,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
} from '../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../helper/bigint.js'
import {
  additionalBesideCombinator,
  objectBesideCombinator,
  checkOnlySplit,
  enumWithoutWrappedNull,
  constraintChecks,
  deepEqualExpression,
  discriminatedMembers,
  evaluatedProperties,
  isKeyCheckedUnion,
  foldAllOfMembers,
  impliedWireType,
  isKeywordOnlyMember,
  isNullMatchedFirst,
  isNullTextRead,
  isPrimitiveUnion,
  itemsSchemaOf,
  isBigintFormat,
  isEvaluatedKeyExpression,
  unlessEvaluated,
  conditionalOutsideObject,
  notPredicate,
  soleKeyword,
  valueListLiteral,
  refTarget,
  unionPrimitiveTypes,
  wireArrayOnce,
  wireNullText,
  wireNumericKind,
  mixedWireTexts,
  mixedWireRead,
  mixedBigintRead,
  zodWrap as _zodWrap,
  regexScope,
  untypedObjectChecks,
  tupleShape,
  untypedChecks,
  untypedGuard,
  sanitizeSchema,
  readCodeExtension,
  typeBesideUnion,
  hasScalarItems,
  readsItemsAsSent,
  uniqueElementsTest,
  arrayElementOf,
} from '../../helper/index.js'
import type { CodeExtensionOptions } from '../../helper/index.js'
import type { EmitOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import {
  issueMessageExpression,
  makeOwnKey,
  normalizeTypes,
  zodError,
  zodErrorPart,
} from '../../utils/index.js'
import { _enum } from './enum.js'
import { int64Input, integer, isInt64 } from './integer.js'
import { number, zodWireNumber } from './number.js'
import { object } from './object.js'
import { parameter, hasParameterSerialization, withoutParameterSerialization } from './parameter.js'
import { string } from './string.js'

/**
 * Zod v4 issue codes, in the order `zod/v4/core/errors.d.ts` declares them. The
 * `x-allOf-message` wrapper matches each in turn and replaces its message.
 */
const ZOD_ISSUE_CODES = [
  'invalid_type',
  'too_big',
  'too_small',
  'invalid_format',
  'not_multiple_of',
  'unrecognized_keys',
  'invalid_union',
  'invalid_key',
  'invalid_element',
  'invalid_value',
  'custom',
] as const

/**
 * The `not` predicate of an inner schema, as the source of a `(val) => ...` arrow, or
 * `undefined` when the inner schema has none this generator can express.
 */
function zodNotPredicate(inner: JSONSchema, parent: JSONSchema) {
  if (inner.$ref) return undefined
  const bigint = isBigintFormat(parent)
  const shared = notPredicate(inner, 'val', 'val', bigint)
  if (shared !== undefined) return shared
  if (soleKeyword(inner) === 'enum' && Array.isArray(inner.enum)) {
    const list = valueListLiteral(inner.enum, bigint)
    // On a nullable parent `val` may be `null`, which a list without `null` does not take as
    // an argument of `includes`; `null` is not among those values, so it passes the `not`.
    return isNullable(parent) && !inner.enum.includes(null)
      ? `(val) => val === null || !${list}.includes(val)`
      : `(val) => !${list}.includes(val)`
  }
  // Anything else is refused when the inner schema, read whole, takes the value. An inner
  // schema this generator reads as any value (an unknown keyword, a `format` with no type)
  // is left out: refusing every value for a keyword it cannot check would be worse.
  const whole = zod(inner)
  return whole === 'z.any()' ? undefined : `(val) => !${whole}.safeParse(val).success`
}

/**
 * Re-push `issue` into `ctx` with `message`. Each issue code is narrowed first: the union of
 * parsed issues does not type-check as a raw issue, while each member does.
 */
export function forwardIssue(message: string) {
  return ZOD_ISSUE_CODES.map(
    (code, i) =>
      `${i === 0 ? '' : 'else '}if(issue.code==='${code}'){ctx.issues.push({...issue,input:issue.input,message:${message}})}`,
  ).join('')
}

/** A message for the issues under the value (with a path); the root's own issues keep theirs. */
export function nestedIssueMessageWrap(inner: string, msg: string) {
  const msgExpr = `issue.path.length>0?${issueMessageExpression(msg)}:issue.message`
  return `(()=>{const Schema=${inner};return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){${forwardIssue(msgExpr)}}}}).pipe(Schema)})()`
}

function elementMessageWrap(inner: string, msg: string) {
  return nestedIssueMessageWrap(inner, msg)
}

/**
 * Generate Zod schema code from JSON Schema.
 *
 * @example
 * ```ts
 * zod({ type: 'string' }, 'MySchema') // 'z.string()'
 * ```
 */
export function zod(
  schema: JSONSchema,
  rootName: string = DEFAULT_ROOT_NAME,
  isZod = false,
  options?: EmitOptions,
): string {
  if ((schema as unknown) === false) return 'z.never()'
  if ((schema as unknown) === true) return 'z.any()'
  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const inner = zod(schema, rootName, isZod, withoutParameterSerialization(options))
    return parameter(schema, inner, options)
  }
  const expression = node(schema, rootName, isZod, options)
  const isWireCoerced = isStringWireLocation(options?.paramIn) && schema['x-coerce'] !== false
  if (!isWireCoerced || !isNullTextRead(schema)) return expression
  const nullFirst = isNullMatchedFirst(schema) ? expression : `${expression}.nullable()`
  return `z.preprocess(${wireNullText('val')},${nullFirst})`
}

/** A keyword-only `allOf` member: the keywords apply when the value has their type. */
function keywordRefines(schema: JSONSchema) {
  return constraintChecks(schema, 'val')
    .map(({ predicate, message }) => `.refine((val) => ${predicate}${zodErrorPart(message)})`)
    .join('')
}

function keywordConstraint(schema: JSONSchema) {
  return `z.any()${keywordRefines(schema)}`
}

/** Push a key's issues (`result`, for the value `v` under key `k`) under that key. */
function forwardKeyIssues(message: string | undefined) {
  return `for(const issue of result.error.issues){ctx.issues.push({code:'custom',input:v,path:[k,...issue.path],message:${message === undefined ? 'issue.message' : JSON.stringify(message)}})}`
}

/**
 * An `allOf`, `anyOf` or `oneOf` with `patternProperties` or `unevaluatedProperties` beside
 * it (#381): the members'
 * objects strip what they do not declare, so the keys are checked on the input before it
 * is parsed — a key a pattern matches against that pattern's schema, a key no member
 * evaluates against `unevaluatedProperties`. `inner` as given when there is nothing to check.
 */
function objectKeysCheck(
  inner: string,
  schema: JSONSchema,
  rootName: string,
  isZod: boolean,
  options: EmitOptions | undefined,
) {
  const patterns = Object.entries(schema.patternProperties ?? {})
  const unevaluated = schema.unevaluatedProperties
  const unevaluatedSchema = typeof unevaluated === 'object' ? unevaluated : undefined
  const evaluated =
    unevaluated === false || unevaluatedSchema !== undefined
      ? evaluatedProperties(schema, options?.definitions)
      : undefined
  if (patterns.length === 0 && evaluated === undefined) return inner
  const patternMessage = schema['x-patternProperties-message'] ?? schema['x-error-message']
  // Each pattern is compiled once per check, ahead of the key loop.
  const regexes = regexScope()
  const patternChecks = patterns
    .map(
      ([pattern, propSchema]) =>
        `if(${regexes.name(pattern)}.test(k)){const result=${zod(propSchema, rootName, isZod, options)}.safeParse(v);if(!result.success){${forwardKeyIssues(patternMessage)}}}`,
    )
    .join('')
  const message = schema['x-unevaluatedProperties-message'] ?? schema['x-error-message']
  const unevaluatedCheck =
    evaluated === undefined
      ? ''
      : unlessEvaluated(
          isEvaluatedKeyExpression(evaluated, 'k', regexes),
          unevaluatedSchema === undefined
            ? `ctx.issues.push({code:'custom',input:o,path:[k],message:${message === undefined ? '`Unrecognized key: "${k}"`' : JSON.stringify(message)}})`
            : `const result=${zod(unevaluatedSchema, rootName, isZod, options)}.safeParse(v);if(!result.success){${forwardKeyIssues(message)}}`,
        )
  // A loop that reads no value walks the keys alone: an unread `v` is reported by a linter
  // (`no-unused-vars`, #593).
  const body = `${patternChecks}${unevaluatedCheck}`
  const entries = /\bv\b/.test(body)
    ? 'const [k,v] of globalThis.Object.entries(o)'
    : 'const k of globalThis.Object.keys(o)'
  return `(()=>{const Schema=${inner};return z.unknown().check((ctx)=>{const o=ctx.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;${regexes.declare()}for(${entries}){${body}}}).pipe(Schema)})()`
}

function node(
  schema: JSONSchema,
  rootName: string,
  isZod: boolean,
  options: EmitOptions | undefined,
): string {
  // The boolean schema `false` matches no value, wherever it sits (a property, a member).
  if (isFalseSchema(schema)) return 'z.never()'
  // `x-codec` is a complete expression of the library that replaces the node, whatever the
  // node is (#610). Read only with `unsafeCodeExtensions`.
  const codec = readCodeExtension(schema, 'x-codec', options)
  if (codec !== undefined) return codec
  // A conditional on a node that is not an object is checked on the value the node read.
  const conditional = conditionalOutsideObject(schema)
  if (conditional !== undefined) {
    const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
    const ifS = zod(condition, rootName, isZod, options)
    const thenCheck =
      consequent === undefined
        ? ''
        : `.refine((val)=>!${ifS}.safeParse(val).success||${zod(consequent, rootName, isZod, options)}.safeParse(val).success${zodErrorPart(thenMessage)})`
    const elseCheck =
      alternative === undefined
        ? ''
        : `.refine((val)=>${ifS}.safeParse(val).success||${zod(alternative, rootName, isZod, options)}.safeParse(val).success${zodErrorPart(elseMessage)})`
    return `${node(rest, rootName, isZod, options)}${thenCheck}${elseCheck}`
  }
  // `additionalProperties` beside a combinator holds the keys the node itself leaves.
  const split = additionalBesideCombinator(schema, options?.definitions, 'input')
  if (split !== undefined) return node(split, rootName, isZod, options)
  // Object keywords beside a combinator hold the keys the node names.
  const split2 = objectBesideCombinator(schema, options?.definitions)
  const checkOnly = split2 === undefined ? undefined : checkOnlySplit(split2, options?.definitions)
  if (split2 !== undefined && checkOnly === undefined) return node(split2, rootName, isZod, options)
  const isStringWireParam = isStringWireLocation(options?.paramIn)
  const isWireCoerced = isStringWireParam && schema['x-coerce'] !== false
  const codeExtOpts: CodeExtensionOptions =
    options?.unsafeCodeExtensions === true ? { unsafeCodeExtensions: true } : {}
  const zodWrap = (zodStr: string, s: JSONSchema, extra?: { readonly nullSchema?: boolean }) =>
    _zodWrap(zodStr, s, {
      ...extra,
      ...codeExtOpts,
      ...(options?.definitions !== undefined && { definitions: options.definitions }),
    })
  const readonly = (v: string) => (options?.readonly ? `${v}.readonly()` : v)
  // The combinator transforms values, so its output cannot merge with the object member's:
  // the member checks the input and the combinator alone parses it (#261).
  if (checkOnly !== undefined) {
    const member: string = node(checkOnly.objectMember, rootName, isZod, options)
    const combinator: string = node(checkOnly.combinator, rootName, isZod, options)
    return zodWrap(
      `z.any().refine((input)=>${member}.safeParse(input).success).pipe(${combinator})`,
      checkOnly.outer,
    )
  }
  const wireArray = (v: string) =>
    isStringWireParam ? `z.preprocess(${wireArrayOnce('val')},${v})` : v
  // A literal schema behind what reads its input into the literal's type: on the wire the
  // text is coerced, and a 64-bit integer is a bigint wherever it comes from.
  const literalInput = (values: readonly unknown[], literal: string) => {
    if (values.every((v) => typeof v === 'number')) {
      if (isInt64(schema)) return `${int64Input(isWireCoerced)}.pipe(${literal})`
      if (isWireCoerced) return zodWireNumber(wireNumericKind(schema, values), literal)
    }
    if (isWireCoerced && values.every((v) => typeof v === 'boolean')) {
      return `z.stringbool().pipe(${literal})`
    }
    const texts = isWireCoerced ? mixedWireTexts(values) : undefined
    if (texts !== undefined && texts.length > 0) {
      return `z.preprocess((val)=>${mixedWireRead(texts, 'val', isInt64(schema))},${literal})`
    }
    // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
    const read = !isWireCoerced && isInt64(schema) ? mixedBigintRead(values, 'val') : undefined
    if (read !== undefined) return `z.preprocess((val)=>${read},${literal})`
    return undefined
  }
  // The expression a `$ref` names, bare: the caller wraps it once with what the node
  // itself carries, a `default` or `nullable` beside the `$ref` included.
  const ref = (s: JSONSchema, rn: string, iz: boolean) => {
    if (s.$ref === undefined) return 'z.any()'
    const target = refTarget(s.$ref, rn, iz, options?.openapi)
    if (target.kind === 'lazy') return `z.lazy(() => ${target.name})`
    if (target.kind === 'value') return target.name
    return target.kind === 'unknown' ? 'z.unknown()' : 'z.any()'
  }

  if (schema.$ref) {
    const items = itemsSchemaOf(schema.items)
    if (schema.type === 'array' && items?.$ref) {
      // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
      // `allOf` of the reference and the array, so the node keeps its default, its wrappers
      // and, on the string wire, the read of a parameter sent once (#432). A document
      // reaches a generator in that form already (#466); this is a node handed over as is.
      return zod(sanitizeSchema(schema), rootName, isZod, options)
    }
    return zodWrap(ref(schema, rootName, isZod), schema)
  }

  // On the wire a value is text whatever its schema, so a typeless constraint says which
  // type to read the text as.
  const impliedType = isWireCoerced ? impliedWireType(schema) : undefined
  if (impliedType !== undefined) {
    return node({ ...schema, type: impliedType }, rootName, isZod, options)
  }

  // A type beside a union applies with it: the two are the members of an `allOf` (#622).
  // On the string wire the node is read as it is written (see `typeBesideUnion`).
  const typed = isStringWireParam ? undefined : typeBesideUnion(schema, options?.definitions)
  if (typed !== undefined) return node(typed, rootName, isZod, options)

  if (schema.oneOf) {
    if (schema.oneOf.length === 0) return zodWrap('z.any()', schema)
    const discriminator = schema.discriminator?.propertyName
    // ZodIntersection (from allOf) is not compatible with discriminatedUnion, so
    // fall back to xor when oneOf contains a $ref or allOf member.
    const hasRefOrAllOf = schema.oneOf.some((s) => s.$ref !== undefined || s.allOf !== undefined)
    // A union wrapped in its key check is no object a discriminated union can read (#381).
    const isDiscriminable = !hasRefOrAllOf && !schema.oneOf.some(isKeyCheckedUnion)
    // A referenced member is held to the discriminator values that select it, so members
    // that overlap (subtypes of one base) do not both match.
    const discriminated = hasRefOrAllOf
      ? discriminatedMembers(schema, schema.oneOf, options?.definitions)
      : undefined
    const schemas = schema.oneOf.map((s, i) => {
      const member = zod(s, rootName, isZod, options)
      const values = discriminated?.members[i]?.values
      if (discriminated === undefined || values === undefined) return member
      const literal =
        values.length === 1
          ? `z.literal(${JSON.stringify(values[0])})`
          : `z.enum(${JSON.stringify(values)})`
      return `z.intersection(${member},z.object({${makeOwnKey(discriminated.propertyName)}:${literal}}))`
    })
    const oneOfMessage = schema['x-oneOf-message'] ?? schema['x-error-message']
    const errorPart = zodErrorPart(oneOfMessage)
    // The text `1` is both a number and a stringbool once coerced, so on the wire the
    // first member that reads it wins rather than every match failing the other.
    const z =
      discriminator && isDiscriminable
        ? `z.discriminatedUnion('${discriminator}',[${schemas.join(',')}]${errorPart})`
        : isWireCoerced
          ? `z.union([${schemas.join(',')}]${errorPart})`
          : `z.xor([${schemas.join(',')}]${errorPart})`
    return zodWrap(objectKeysCheck(z, schema, rootName, isZod, options), schema)
  }

  if (schema.anyOf) {
    if (schema.anyOf.length === 0) return zodWrap('z.any()', schema)
    const schemas = schema.anyOf.map((s) => zod(s, rootName, isZod, options))
    const anyOfMessage =
      schema['x-implication-message'] ?? schema['x-anyOf-message'] ?? schema['x-error-message']
    const errorPart = zodErrorPart(anyOfMessage)
    return zodWrap(
      objectKeysCheck(
        `z.union([${schemas.join(',')}]${errorPart})`,
        schema,
        rootName,
        isZod,
        options,
      ),
      schema,
    )
  }

  if (schema.allOf) {
    if (schema.allOf.length === 0) return zodWrap('z.any()', schema)
    const nullable = isNullable(schema) || schema.allOf.some(isNullTypeMember)
    const defaultValue = schema.allOf.find(isDefaultOnlyMember)?.default
    const holdsBigint = (member: JSONSchema) =>
      bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined
    const members = foldAllOfMembers(
      schema.allOf.filter((s) => !isShapelessMember(s)),
      isWireCoerced,
      holdsBigint,
    )
    const readers = members.filter((member) => !isKeywordOnlyMember(member))
    const [reader] = readers
    // A 64-bit member gives a bigint, and an intersection cannot merge it with the number a
    // keyword-only member passes through, so the keywords are checked on what it gives (#402).
    const schemas =
      reader !== undefined && readers.length === 1 && members.length > 1 && holdsBigint(reader)
        ? [
            `${zod(reader, rootName, isZod, options)}${members
              .filter(isKeywordOnlyMember)
              .map((member) => keywordRefines(member))
              .join('')}`,
          ]
        : members.map((s) =>
            isKeywordOnlyMember(s) ? keywordConstraint(s) : zod(s, rootName, isZod, options),
          )
    if (schemas.length === 0) return zodWrap('z.any()', { ...schema, nullable })
    const intersected =
      schemas.length === 1 && schemas[0] !== undefined
        ? schemas[0]
        : schemas.reduce((acc, s) => `z.intersection(${acc},${s})`)
    const allOfMessage = schema['x-allOf-message']
    const baseResult = allOfMessage
      ? (() => {
          const msgExpr = issueMessageExpression(allOfMessage)
          const branches = forwardIssue(msgExpr)
          return `(()=>{const Schema=${intersected};return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){${branches}}}}).pipe(Schema)})()`
        })()
      : intersected
    const checked = objectKeysCheck(baseResult, schema, rootName, isZod, options)
    // Carry the default through `merged` so zodWrap applies `.nullable()` before
    // `.default()`; a `default: null` is only valid against the nullable type.
    const mergedDefault = defaultValue !== undefined ? defaultValue : schema.default
    const merged: JSONSchema = {
      ...schema,
      nullable,
      ...(mergedDefault !== undefined && { default: mergedDefault }),
    }
    return zodWrap(checked, merged)
  }

  if (schema.not) {
    const notMessage = schema['x-not-message']
    const errorPart = zodErrorPart(notMessage)
    const { not: inner, ...withoutNot } = schema
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof inner !== 'object' || inner === null) return zodWrap('z.any()', schema)
    const predicate = inner.$ref
      ? `(val) => !${ref(inner, '', false)}.safeParse(val).success`
      : zodNotPredicate(inner, withoutNot)
    // The keywords beside `not` still hold, with or without a `type` among them (#653): the
    // predicate narrows what they take, not any value. Beside nothing that takes fewer values
    // than any, the node is the predicate alone.
    const base = zod(withoutNot, rootName, isZod, options)
    if (withoutNot.type !== undefined || base !== zodWrap('z.any()', withoutNot)) {
      return predicate ? `${base}.refine(${predicate}${errorPart})` : base
    }
    if (predicate) return zodWrap(`z.any().refine(${predicate}${errorPart})`, schema)
    return zodWrap('z.any()', schema)
  }

  if (schema.const !== undefined) {
    const value = schema.const
    // v3.0: x-const-message overrides x-error-message for `const` mismatch.
    const constMessage = schema['x-const-message'] ?? schema['x-error-message']
    const errorPart = zodErrorPart(constMessage)
    const literal =
      typeof value === 'number' && isInt64(schema)
        ? `z.literal(${bigintValueLiteral(value)}${errorPart})`
        : isPrimitive(value)
          ? `z.literal(${JSON.stringify(value)}${errorPart})`
          : `z.custom<${JSON.stringify(value)}>((input) => ${deepEqualExpression(value, 'input')}${errorPart})`
    return zodWrap(literalInput([value], literal) ?? literal, schema)
  }
  if (schema.enum) {
    const values = schema.enum.filter((value) => value !== null)
    const piped =
      values.length > 0 ? literalInput(values, _enum({ ...schema, enum: values })) : undefined
    if (piped === undefined) return zodWrap(_enum(enumWithoutWrappedNull(schema)), schema)
    // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
    const hasNull = values.length < schema.enum.length
    return zodWrap(hasNull && !isNullable(schema) ? `${piped}.nullable()` : piped, schema)
  }
  if (schema.properties) return readonly(zodWrap(object(schema, rootName, isZod, options), schema))

  const types = normalizeTypes(schema.type)
  const primitive = (primitiveType: string) => {
    if (primitiveType === 'string') return string(schema)
    if (primitiveType === 'number') return number(schema, { wire: isWireCoerced })
    if (primitiveType === 'integer') return integer(schema, { wire: isWireCoerced })
    if (primitiveType !== 'boolean') return undefined
    const errorMessage = schema['x-error-message']
    const errorArg = errorMessage ? zodError(errorMessage) : ''
    // `x-coerce: false` reads the value there, not its text, as the number branches do (#442).
    if (isWireCoerced) {
      return `z.stringbool(${errorArg ? `{error:${errorArg.replaceAll(/^{error:|}$/g, '')}}` : ''})`
    }
    const coercePrefix = schema['x-coerce'] === true ? 'coerce.' : ''
    return `z.${coercePrefix}boolean(${errorArg})`
  }
  if (isPrimitiveUnion(types, isWireCoerced)) {
    const members = unionPrimitiveTypes(types, isWireCoerced)
      .map(primitive)
      .filter((m) => m !== undefined)
    return zodWrap(`z.union([${members.join(',')}])`, schema)
  }
  for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
    if (!types.includes(primitiveType)) continue
    const expression = primitive(primitiveType)
    if (expression !== undefined) return zodWrap(expression, schema)
  }

  if (types.includes('array')) {
    const errorMessage = schema['x-error-message']
    const baseError = zodErrorPart(errorMessage)
    const lengthMessage = schema['x-length-message']
    const minItemsMessage = schema['x-minItems-message'] ?? lengthMessage
    const minError = zodErrorPart(minItemsMessage)
    const maxItemsMessage = schema['x-maxItems-message'] ?? lengthMessage
    const maxError = zodErrorPart(maxItemsMessage)
    const fixedItemsMessage = minItemsMessage ?? maxItemsMessage
    const fixedItemsError = zodErrorPart(fixedItemsMessage)
    const uniqueMessage = schema['x-uniqueItems-message']
    const uniqueError = zodErrorPart(uniqueMessage)
    if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) {
      // A position `minItems` does not reach may be left out, and the elements after the
      // prefix are the rest argument: `items`, `unevaluatedItems`, or any value (#328).
      const shape = tupleShape(schema)
      const items = shape.prefix.map((s, i) => {
        const item = zod(s, rootName, isZod, options)
        return i < shape.required ? item : `${item}.optional()`
      })
      const unevaluatedItemsMessage = schema['x-unevaluatedItems-message']
      const unevaluatedItemsError = zodErrorPart(unevaluatedItemsMessage)
      const rest =
        shape.rest === 'closed'
          ? undefined
          : shape.rest === 'open'
            ? 'z.unknown()'
            : zod(shape.rest, rootName, isZod, options)
      const tupleArgs = rest ? `[${items.join(',')}],${rest}` : `[${items.join(',')}]`
      const tupleError =
        schema.unevaluatedItems === false && unevaluatedItemsMessage
          ? unevaluatedItemsError
          : baseError
      const tupleLength = [
        ...(shape.min === undefined ? [] : [`.refine((val)=>val.length>=${shape.min}${minError})`]),
        ...(shape.max === undefined ? [] : [`.refine((val)=>val.length<=${shape.max}${maxError})`]),
      ].join('')
      const tupleExpr = `z.tuple(${tupleArgs}${tupleError})${tupleLength}`
      const prefixItemsMessage = schema['x-prefixItems-message']
      const wrapped = prefixItemsMessage
        ? elementMessageWrap(tupleExpr, prefixItemsMessage)
        : tupleExpr
      return readonly(zodWrap(wireArray(wrapped), schema))
    }
    // An `items` list is `prefixItems` by now (`sanitizeSchema`, #297); see `itemsSchemaOf`.
    // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
    const element = arrayElementOf(schema)
    const item =
      element.schema === false
        ? 'z.never()'
        : element.schema === undefined
          ? 'z.any()'
          : zod(element.schema, rootName, isZod, options)
    const itemsMessage = element.message
    const arrayBase = `z.array(${item}${baseError})`
    const base = itemsMessage ? elementMessageWrap(arrayBase, itemsMessage) : arrayBase
    // `uniqueItems` compares the elements as JSON does (#641): scalars through a `Set`, and
    // an object or an array by its content, on the input when reading may change it.
    const isUniqueOnInput =
      schema.uniqueItems === true && !readsItemsAsSent(schema, options?.definitions)
    const uniqueTest = hasScalarItems(schema, options?.definitions)
      ? 'new globalThis.Set(val).size===val.length'
      : uniqueElementsTest('val')
    const unique =
      schema.uniqueItems === true && !isUniqueOnInput
        ? `.refine((val)=>${uniqueTest}${uniqueError})`
        : ''
    // v3.0: contains / minContains / maxContains as separate refines for
    // independent error messages (silent-bug fix).
    const containsChain = (() => {
      const containsSchema = schema.contains
      // `contains: false` is a schema too: no element meets it.
      if (containsSchema === undefined) return ''
      const containsZod = zod(containsSchema, rootName, isZod, options)
      const minC = schema.minContains
      const maxC = schema.maxContains
      const fallback = schema['x-contains-message'] ?? errorMessage
      const parts: string[] = []
      if (minC === undefined && maxC === undefined) {
        const containsArg = zodErrorPart(fallback)
        parts.push(
          `.refine((val)=>{const Schema=${containsZod};return val.some((item)=>Schema.safeParse(item).success)}${containsArg})`,
        )
      } else {
        const effectiveMin = minC ?? 1
        if (effectiveMin > 0) {
          const minContainsMessage = schema['x-minContains-message'] ?? fallback
          const minContainsArg = zodErrorPart(minContainsMessage)
          parts.push(
            `.refine((val)=>{const Schema=${containsZod};return val.filter((item)=>Schema.safeParse(item).success).length>=${effectiveMin}}${minContainsArg})`,
          )
        }
        if (maxC !== undefined) {
          const maxContainsMessage = schema['x-maxContains-message'] ?? fallback
          const maxContainsArg = zodErrorPart(maxContainsMessage)
          parts.push(
            `.refine((val)=>{const Schema=${containsZod};return val.filter((item)=>Schema.safeParse(item).success).length<=${maxC}}${maxContainsArg})`,
          )
        }
      }
      return parts.join('')
    })()
    const { minItems, maxItems } = schema
    // unevaluatedItems is handled in the prefixItems branch; with a single
    // `items` schema (no prefixItems), JSON Schema 2020-12 §11.3 makes the
    // keyword redundant — items already validates every element.
    const arrayExpr =
      typeof minItems === 'number' && typeof maxItems === 'number'
        ? minItems === maxItems
          ? `${base}.length(${minItems}${fixedItemsError})${unique}${containsChain}`
          : `${base}.min(${minItems}${minError}).max(${maxItems}${maxError})${unique}${containsChain}`
        : typeof minItems === 'number'
          ? `${base}.min(${minItems}${minError})${unique}${containsChain}`
          : typeof maxItems === 'number'
            ? `${base}.max(${maxItems}${maxError})${unique}${containsChain}`
            : `${base}${unique}${containsChain}`
    // A value that is no array goes on to the array, which reports it.
    const checked = isUniqueOnInput
      ? `z.unknown().refine((val)=>!globalThis.Array.isArray(val)||${uniqueTest}${uniqueError}).pipe(${arrayExpr})`
      : arrayExpr
    return readonly(zodWrap(wireArray(checked), schema))
  }

  if (types.includes('object')) {
    return readonly(zodWrap(object(schema, rootName, isZod, options), schema))
  }
  if (types.includes('date')) {
    const errorMessage = schema['x-error-message']
    const errorArg = errorMessage ? zodError(errorMessage) : ''
    const coercePrefix = schema['x-coerce'] === true || isStringWireParam ? 'coerce.' : ''
    return zodWrap(`z.${coercePrefix}date(${errorArg})`, schema)
  }
  if (types.length === 1 && types[0] === 'null') {
    const errorMessage = schema['x-error-message']
    const errorArg = errorMessage ? zodError(errorMessage) : ''
    return zodWrap(`z.null(${errorArg})`, schema, { nullSchema: true })
  }

  // An `allOf` member that is only `additionalProperties` still constrains every value.
  if (typeof schema.additionalProperties === 'object') {
    return readonly(zodWrap(object(schema, rootName, isZod, options), schema))
  }
  // Keywords that read an object's keys, with no `type`, hold only when the value is one.
  if (isUntypedObjectCheck(schema)) {
    const refines = untypedObjectChecks(schema).map(
      (check) =>
        `.refine((val)=>typeof val!=='object'||val===null||globalThis.Array.isArray(val)||${zod(check.schema, rootName, isZod, options)}.safeParse(val).success${zodErrorPart(check.message)})`,
    )
    return zodWrap(`z.any()${refines.join('')}`, schema)
  }

  // Keywords of one type, with no `type`, hold only when the value has that type (#465).
  const untyped = untypedChecks(schema)
  if (untyped.length > 0) {
    const test = untyped
      .map(
        (check) =>
          `(${untypedGuard(check.kind, 'val')}||${zod(check.schema, rootName, isZod, options)}.safeParse(val).success)`,
      )
      .join('&&')
    return zodWrap(
      `z.any().refine((val)=>${test}${zodErrorPart(schema['x-error-message'])})`,
      schema,
    )
  }

  return zodWrap('z.any()', schema)
}
