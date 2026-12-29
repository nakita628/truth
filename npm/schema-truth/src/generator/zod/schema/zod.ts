import { DEFAULT_ROOT_NAME } from '../../../constants/index.js'
import {
  isDefaultOnlyMember,
  hasCombinator,
  isFalseSchema,
  isInt64,
  isNullTypeMember,
  isNullable,
  isPlainObject,
  isPrimitive,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
  isArrowExpression,
} from '../../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../../helper/bigint.js'
import type { CodeExtensionOptions } from '../../../helper/index.js'
import {
  onBigints,
  onReadValue,
  additionalBesideCombinator,
  objectBesideCombinator,
  checkOnlySplit,
  isReadAsSent,
  enumWithoutWrappedNull,
  constraintChecks,
  deepEqualExpression,
  discriminatedMembers,
  evaluatedProperties,
  isInputChecked,
  foldAllOfMembers,
  impliedWireType,
  isKeywordOnlyMember,
  isTypelessMember,
  keywordsBesideUnion,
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
  issueMessageExpression,
  makeOwnKey,
  zodError,
  zodErrorPart,
  zodForwardCheck,
  zodIntersectionMember,
  zodIssueCheck,
  zodKeywordCheck,
  keywordChecks,
  zodInt64Input,
  zodWireNumber,
  forwardIssue,
  nestedIssueMessageWrap,
  withKeysOfNot,
  elementRead,
  withHeldObjectType,
} from '../../../helper/index.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { normalizeTypes } from '../../../utils/index.js'
import { _enum } from './enum.js'
import { integer } from './integer.js'
import { number } from './number.js'
import { object } from './object.js'
import { parameter, hasParameterSerialization, withoutParameterSerialization } from './parameter.js'
import { string } from './string.js'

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
  /**
   * The `not` predicate of an inner schema, as the source of a `(val) => ...` arrow, or
   * `undefined` when the inner schema has none this generator can express.
   */
  function zodNotPredicate(refused: JSONSchema, parent: JSONSchema, isJoined = false) {
    const [given] = onReadValue(refused, options)
    const inner = onBigints(given, parent, options?.definitions)
    if (inner.$ref) return undefined
    const bigint = isBigintFormat(parent)
    // What a combinator reads (`isJoined`) has the types of its members, and TypeScript refuses
    // to compare it with a value none of them has, so `val` is read as `unknown` there.
    const argument = isJoined ? 'val: unknown' : 'val'
    const shared = notPredicate(given, 'val', argument, bigint)
    if (shared !== undefined) return shared
    if (soleKeyword(given) === 'enum' && given.enum?.every(isPrimitive) === true) {
      const list = valueListLiteral(given.enum, bigint)
      // `includes` takes no `unknown`, which `val` is ahead of a combinator too.
      if (hasCombinator(parent)) return `(${argument}) => !${list}.some((item) => item === val)`
      // On a nullable parent `val` may be `null`, which a list without `null` does not take as
      // an argument of `includes`; `null` is not among those values, so it passes the `not`.
      return isNullable(parent) && !given.enum.includes(null)
        ? `(val) => val === null || !${list}.includes(val)`
        : `(val) => !${list}.includes(val)`
    }
    // Anything else is refused when the inner schema, read whole, takes the value. An inner
    // schema this generator reads as any value (an unknown keyword, a `format` with no type)
    // is left out: refusing every value for a keyword it cannot check would be worse.
    const whole = zod(inner, DEFAULT_ROOT_NAME, false, {
      ...(options?.constNames !== undefined && { constNames: options.constNames }),
    })
    return whole === 'z.any()' ? undefined : `(val) => !${whole}.safeParse(val).success`
  }

  /** A schema that checks a value the node has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema, read: JSONSchema) {
    const [member, memberOptions] = onReadValue(
      onBigints(schemaOfValue, read, options?.definitions),
      options,
    )
    return zod(member, rootName, isZod, memberOptions)
  }

  /** A keyword-only `allOf` member: the keywords apply when the value has their type. */
  function keywordRefines(member: JSONSchema) {
    const own = keywordChecks(member, 'val')
      .filter(({ message }) => message === undefined)
      .map(zodKeywordCheck)
    const worded = constraintChecks(member, 'val')
      .filter(({ message }) => message !== undefined)
      .map(({ predicate, message }) => `.refine((val) => ${predicate}${zodErrorPart(message)})`)
    return [...own, ...worded].join('')
  }

  /** Push an issue of the key check; a message that is an arrow source is applied to it (#745). */
  function pushIssue(fields: string, message: string) {
    return isArrowExpression(message)
      ? `const issue={code:'custom' as const,${fields}};ctx.issues.push({...issue,message:${issueMessageExpression(message)}})`
      : `ctx.issues.push({code:'custom',${fields},message:${JSON.stringify(message)}})`
  }

  /** Push a key's issues (`result`, for the value `v` under key `k`) under that key. */
  function forwardKeyIssues(message: string | undefined) {
    if (message === undefined) {
      return "for(const issue of result.error.issues){ctx.issues.push({code:'custom',input:v,path:[k,...issue.path],message:issue.message})}"
    }
    const isArrow = isArrowExpression(message)
    const inner = isArrow ? '{path}' : 'issue'
    const path = isArrow ? 'path' : 'issue.path'
    return `for(const ${inner} of result.error.issues){${pushIssue(`input:v,path:[k,...${path}]`, message)}}`
  }

  /**
   * An `allOf`, `anyOf` or `oneOf` with `patternProperties` or `unevaluatedProperties` beside
   * it (#381): the members'
   * objects strip what they do not declare, so the keys are checked on the input before it
   * is parsed — a key a pattern matches against that pattern's schema, a key no member
   * evaluates against `unevaluatedProperties`. `inner` as given when there is nothing to check.
   */
  function objectKeysCheck(inner: string, owner: JSONSchema) {
    const patterns = Object.entries(owner.patternProperties ?? {})
    const unevaluated = owner.unevaluatedProperties
    const unevaluatedSchema = typeof unevaluated === 'object' ? unevaluated : undefined
    const evaluated =
      unevaluated === false || unevaluatedSchema !== undefined
        ? evaluatedProperties(owner, options?.definitions)
        : undefined
    if (patterns.length === 0 && evaluated === undefined) return inner
    const patternMessage = owner['x-patternProperties-message'] ?? owner['x-error-message']
    // Each pattern is compiled once per check, ahead of the key loop.
    const regexes = regexScope()
    const patternChecks = patterns
      .map(
        ([pattern, propSchema]) =>
          `if(${regexes.name(pattern)}.test(k)){const result=${zod(propSchema, rootName, isZod, options)}.safeParse(v);if(!result.success){${forwardKeyIssues(patternMessage)}}}`,
      )
      .join('')
    const message = owner['x-unevaluatedProperties-message'] ?? owner['x-error-message']
    // With no message of its own an unknown key is the issue Zod reports for one, in the locale it
    // is set to (#751). It stands at the key (#333): an intersection drops one with no path that
    // the other side does not report too.
    const refusal =
      message === undefined
        ? "ctx.issues.push({code:'unrecognized_keys',keys:[k],input:{...o},path:[k]})"
        : pushIssue('input:o,path:[k]', message)
    const unevaluatedCheck =
      evaluated === undefined
        ? ''
        : unlessEvaluated(
            isEvaluatedKeyExpression(evaluated, 'k', regexes),
            unevaluatedSchema === undefined
              ? refusal
              : `const result=${zod(unevaluatedSchema, rootName, isZod, options)}.safeParse(v);if(!result.success){${forwardKeyIssues(message)}}`,
          )
    // A loop that reads no value walks the keys alone: an unread `v` is reported by a linter
    // (`no-unused-vars`, #593).
    const body = `${patternChecks}${unevaluatedCheck}`
    const entries = /\bv\b/.test(body)
      ? 'const [k,v] of globalThis.Object.entries(o)'
      : 'const k of globalThis.Object.keys(o)'
    const check = `.check((ctx)=>{const o=ctx.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;${regexes.declare()}for(${entries}){${body}}})`
    // A pipe goes on past an `unrecognized_keys`, and a union after it drops the issue. A codec
    // stops at any.
    const checked =
      evaluated !== undefined && unevaluatedSchema === undefined && message === undefined
        ? `z.codec(z.any()${check},Schema,{decode:(input)=>input,encode:(output)=>output})`
        : `z.unknown()${check}.pipe(Schema)`
    return `(()=>{const Schema=${inner};return ${checked}})()`
  }

  function node(current: JSONSchema): string {
    // `x-codec` is a complete expression of the library that replaces the node, whatever the
    // node is (#610). Read only with `unsafeCodeExtensions`.
    const codec = readCodeExtension(current, 'x-codec', options)
    if (codec !== undefined) return codec
    // The boolean schema `false` matches no value, wherever it sits (a property, a member).
    if (isFalseSchema(current)) {
      const message = current['x-not-message'] ?? current['x-error-message']
      return message === undefined ? 'z.never()' : `z.never(${zodError(message)})`
    }
    // A conditional on a node that is not an object is checked on the value the node read.
    const conditional = conditionalOutsideObject(current, options)
    if (conditional !== undefined) {
      const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
      const ifS = readValue(condition, rest)
      const thenCheck =
        consequent === undefined
          ? ''
          : `.refine((val)=>!${ifS}.safeParse(val).success||${readValue(consequent, rest)}.safeParse(val).success${zodErrorPart(thenMessage)})`
      const elseCheck =
        alternative === undefined
          ? ''
          : `.refine((val)=>${ifS}.safeParse(val).success||${readValue(alternative, rest)}.safeParse(val).success${zodErrorPart(elseMessage)})`
      // `x-catch` stands in for a value a branch refuses too, so it goes after the checks.
      const { 'x-catch': _caught, ...open } = rest
      return _zodWrap(`${node(open)}${thenCheck}${elseCheck}`, rest, {
        isCatchOnly: true,
        ...(options?.definitions !== undefined && { definitions: options.definitions }),
      })
    }
    // `additionalProperties` beside a combinator holds the keys the node itself leaves.
    const split = additionalBesideCombinator(current, options?.definitions, 'input')
    if (split !== undefined) return node(split)
    // Object keywords beside a combinator hold the keys the node names.
    const split2 = objectBesideCombinator(
      withHeldObjectType(current, options?.definitions),
      options?.definitions,
    )
    const checkOnly =
      split2 === undefined ? undefined : checkOnlySplit(split2, options?.definitions)
    if (split2 !== undefined && checkOnly === undefined) return node(split2)
    const isStringWireParam = isStringWireLocation(options?.paramIn)
    const isWireCoerced = isStringWireParam && current['x-coerce'] !== false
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
      const member: string = node(checkOnly.objectMember)
      const combinator: string = node(checkOnly.combinator)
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
        if (isInt64(current)) return `${zodInt64Input(isWireCoerced)}.pipe(${literal})`
        if (isWireCoerced) return zodWireNumber(wireNumericKind(current, values), literal)
      }
      if (isWireCoerced && values.every((v) => typeof v === 'boolean')) {
        return `z.stringbool().pipe(${literal})`
      }
      const texts = isWireCoerced ? mixedWireTexts(values) : undefined
      if (texts !== undefined && texts.length > 0) {
        return `z.preprocess((val)=>${mixedWireRead(texts, 'val', isInt64(current))},${literal})`
      }
      // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
      const read = !isWireCoerced && isInt64(current) ? mixedBigintRead(values, 'val') : undefined
      if (read !== undefined) return `z.preprocess((val)=>${read},${literal})`
      return undefined
    }
    // The expression a `$ref` names, bare: the caller wraps it once with what the node
    // itself carries, a `default` or `nullable` beside the `$ref` included.
    const ref = (s: JSONSchema, rn: string, iz: boolean) => {
      if (s.$ref === undefined) return 'z.any()'
      const target = refTarget(s.$ref, rn, iz, options)
      if (target.kind === 'lazy') {
        // In a document only a name on a cycle is read later than it is declared, and in
        // a getter it is read once every declaration is made.
        const bare =
          options?.cyclicRefs !== undefined &&
          (options.deferred === true || !options.cyclicRefs.has(target.name))
        return bare ? target.name : `z.lazy(() => ${target.name})`
      }
      if (target.kind === 'value') return target.name
      return target.kind === 'unknown' ? 'z.unknown()' : 'z.any()'
    }
    const notPredicateOf = (inner: JSONSchema, beside: JSONSchema, isJoined = false) =>
      onBigints(inner, beside, options?.definitions).$ref
        ? `(val) => !${ref(inner, '', false)}.safeParse(val).success`
        : zodNotPredicate(inner, beside, isJoined)
    // The `not` beside a combinator holds for the value that was sent (#723). A member may leave
    // out a key of it or read it into another value, so there the input is checked ahead of the
    // combinator. Where reading hands the value back it is checked after, and the schema keeps
    // its input type. On the string wire the input is text, so the value read from it is checked (#724).
    const notCheck = (combinator: string, members: readonly JSONSchema[]) => {
      const { not: inner, ...beside } = current
      if (!isPlainObject(inner)) return combinator
      const isJoined = isStringWireParam || isReadAsSent(members, options?.definitions)
      const predicate = notPredicateOf(inner, beside, isJoined)
      if (predicate === undefined) return combinator
      const check = `.refine(${predicate}${zodErrorPart(current['x-not-message'])})`
      return isJoined ? `${combinator}${check}` : `z.unknown()${check}.pipe(${combinator})`
    }
    // On the string wire the keywords of a number and a string beside a union are checked on the
    // value it reads from the text, as the members of an `allOf` check it there (#845).
    const wireKeywords = isStringWireParam ? keywordsBesideUnion(current) : undefined
    const keywordCheck = (combinator: string) =>
      wireKeywords === undefined ? combinator : `${combinator}${keywordRefines(wireKeywords)}`

    if (current.$ref) {
      const items = itemsSchemaOf(current.items)
      if (current.type === 'array' && items?.$ref) {
        // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
        // `allOf` of the reference and the array, so the node keeps its default, its wrappers
        // and, on the string wire, the read of a parameter sent once (#432). A document
        // reaches a generator in that form already (#466); this is a node handed over as is.
        return zod(sanitizeSchema(current), rootName, isZod, options)
      }
      return zodWrap(ref(current, rootName, isZod), current)
    }

    // On the wire a value is text whatever its schema, so a typeless constraint says which
    // type to read the text as.
    const impliedType = isWireCoerced ? impliedWireType(current) : undefined
    if (impliedType !== undefined) {
      return node({ ...current, type: impliedType })
    }

    // A type beside a union applies with it: the two are the members of an `allOf` (#622).
    // On the string wire the node is read as it is written (see `typeBesideUnion`).
    const typed = isStringWireParam ? undefined : typeBesideUnion(current, options?.definitions)
    if (typed !== undefined) return node(typed)

    if (current.oneOf) {
      if (current.oneOf.length === 0) return zodWrap('z.any()', current)
      const discriminator = current.discriminator?.propertyName
      // ZodIntersection (from allOf) is not compatible with discriminatedUnion, so
      // fall back to xor when oneOf contains a $ref or allOf member.
      const hasRefOrAllOf = current.oneOf.some((s) => s.$ref !== undefined || s.allOf !== undefined)
      // A union behind a check on its input is no object a discriminated union can read (#381).
      const isDiscriminable = !hasRefOrAllOf && !current.oneOf.some(isInputChecked)
      // A referenced member is held to the discriminator values that select it, so members
      // that overlap (subtypes of one base) do not both match.
      const discriminated = hasRefOrAllOf
        ? discriminatedMembers(current, current.oneOf, options?.definitions)
        : undefined
      const schemas = current.oneOf.map((s, i) => {
        const member = zod(s, rootName, isZod, options)
        const values = discriminated?.members[i]?.values
        if (discriminated === undefined || values === undefined) return member
        const literal =
          values.length === 1
            ? `z.literal(${JSON.stringify(values[0])})`
            : `z.enum(${JSON.stringify(values)})`
        return `z.intersection(${member},z.object({${makeOwnKey(discriminated.propertyName)}:${literal}}))`
      })
      const oneOfMessage = current['x-oneOf-message'] ?? current['x-error-message']
      const errorPart = zodErrorPart(oneOfMessage)
      // The text `1` is both a number and a stringbool once coerced, so on the wire the
      // first member that reads it wins rather than every match failing the other.
      const z =
        discriminator && isDiscriminable
          ? `z.discriminatedUnion(${JSON.stringify(discriminator)},[${schemas.join(',')}]${errorPart})`
          : isWireCoerced
            ? `z.union([${schemas.join(',')}]${errorPart})`
            : `z.xor([${schemas.join(',')}]${errorPart})`
      return zodWrap(notCheck(keywordCheck(objectKeysCheck(z, current)), current.oneOf), current)
    }

    if (current.anyOf) {
      if (current.anyOf.length === 0) return zodWrap('z.any()', current)
      const schemas = current.anyOf.map((s) => zod(s, rootName, isZod, options))
      const anyOfMessage =
        current['x-implication-message'] ?? current['x-anyOf-message'] ?? current['x-error-message']
      const errorPart = zodErrorPart(anyOfMessage)
      return zodWrap(
        notCheck(
          keywordCheck(objectKeysCheck(`z.union([${schemas.join(',')}]${errorPart})`, current)),
          current.anyOf,
        ),
        current,
      )
    }

    if (current.allOf) {
      if (current.allOf.length === 0) return zodWrap('z.any()', current)
      const nullable = isNullable(current) || current.allOf.some(isNullTypeMember)
      const defaultValue = current.allOf.find(isDefaultOnlyMember)?.default
      const holdsBigint = (member: JSONSchema) =>
        bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined
      const members = foldAllOfMembers(
        current.allOf.filter((s) => !isShapelessMember(s)),
        isWireCoerced,
        holdsBigint,
        options?.definitions,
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
              isKeywordOnlyMember(s)
                ? `z.any()${keywordRefines(s)}`
                : zod(s, rootName, isZod, options),
            )
      if (schemas.length === 0) {
        return zodWrap(notCheck('z.any()', members), { ...current, nullable })
      }
      // A member that says nothing of the value's type is typed `unknown`, so the intersection
      // keeps the type of the others; with no other, it keeps its own (#847).
      const isTyped = members.some((member) => !isTypelessMember(member))
      const intersected =
        schemas.length === 1 && schemas[0] !== undefined
          ? schemas[0]
          : schemas
              .map((code, index) => (isTyped ? zodIntersectionMember(code, members[index]) : code))
              .reduce((acc, s) => `z.intersection(${acc},${s})`)
      const allOfMessage = current['x-allOf-message']
      const baseResult = allOfMessage
        ? (() => {
            const msgExpr = issueMessageExpression(allOfMessage)
            const branches = forwardIssue(msgExpr)
            return `(()=>{const Schema=${intersected};return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){${branches}}}}).pipe(Schema)})()`
          })()
        : intersected
      const checked = notCheck(objectKeysCheck(baseResult, current), members)
      // Carry the default through `merged` so zodWrap applies `.nullable()` before
      // `.default()`; a `default: null` is only valid against the nullable type.
      const mergedDefault = defaultValue !== undefined ? defaultValue : current.default
      const merged: JSONSchema = {
        ...current,
        nullable,
        ...(mergedDefault !== undefined && { default: mergedDefault }),
      }
      return zodWrap(checked, merged)
    }

    if (current.not) {
      const notMessage = current['x-not-message']
      const errorPart = zodErrorPart(notMessage)
      const { not: inner, ...withoutNot } = current
      // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
      if (typeof inner !== 'object' || inner === null) return zodWrap('z.any()', current)
      const predicate = notPredicateOf(inner, withoutNot)
      // The keywords beside `not` still hold, with or without a `type` among them (#653): the
      // predicate narrows what they take, not any value. Beside nothing that takes fewer values
      // than any, the node is the predicate alone.
      const base = zod(withKeysOfNot(withoutNot, inner), rootName, isZod, options)
      if (withoutNot.type !== undefined || base !== zodWrap('z.any()', withoutNot)) {
        return predicate ? `${base}.refine(${predicate}${errorPart})` : base
      }
      if (predicate) return zodWrap(`z.any().refine(${predicate}${errorPart})`, current)
      return zodWrap('z.any()', current)
    }

    if (current.const !== undefined) {
      const value = current.const
      // v3.0: x-const-message overrides x-error-message for `const` mismatch.
      const constMessage = current['x-const-message'] ?? current['x-error-message']
      const errorPart = zodErrorPart(constMessage)
      const literal =
        typeof value === 'number' && isInt64(current)
          ? `z.literal(${bigintValueLiteral(value)}${errorPart})`
          : isPrimitive(value)
            ? `z.literal(${JSON.stringify(value)}${errorPart})`
            : `z.custom<${JSON.stringify(value)}>((input) => ${deepEqualExpression(value, 'input')}${errorPart})`
      return zodWrap(literalInput([value], literal) ?? literal, current)
    }
    if (current.enum) {
      const values = current.enum.filter((value) => value !== null)
      const piped =
        values.length > 0 ? literalInput(values, _enum({ ...current, enum: values })) : undefined
      if (piped === undefined) return zodWrap(_enum(enumWithoutWrappedNull(current)), current)
      // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
      const hasNull = values.length < current.enum.length
      return zodWrap(hasNull && !isNullable(current) ? `${piped}.nullable()` : piped, current)
    }
    if (current.properties) {
      return readonly(zodWrap(object(current, rootName, isZod, options), current))
    }

    const types = normalizeTypes(current.type)
    const primitive = (primitiveType: string) => {
      if (primitiveType === 'string') return string(current)
      if (primitiveType === 'number') return number(current, { wire: isWireCoerced })
      if (primitiveType === 'integer') return integer(current, { wire: isWireCoerced })
      if (primitiveType !== 'boolean') return undefined
      const errorMessage = current['x-error-message']
      const errorArg = errorMessage ? zodError(errorMessage) : ''
      // `x-coerce: false` reads the value there, not its text, as the number branches do (#442).
      if (isWireCoerced) {
        return `z.stringbool(${errorArg ? `{error:${errorArg.replaceAll(/^{error:|}$/g, '')}}` : ''})`
      }
      const coercePrefix = current['x-coerce'] === true ? 'coerce.' : ''
      return `z.${coercePrefix}boolean(${errorArg})`
    }
    if (isPrimitiveUnion(types, isWireCoerced)) {
      const members = unionPrimitiveTypes(types, isWireCoerced)
        .map(primitive)
        .filter((m) => m !== undefined)
      const message = zodErrorPart(current['x-error-message'])
      return zodWrap(`z.union([${members.join(',')}]${message})`, current)
    }
    for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
      if (!types.includes(primitiveType)) continue
      const expression = primitive(primitiveType)
      if (expression !== undefined) return zodWrap(expression, current)
    }

    if (types.includes('array')) {
      const errorMessage = current['x-error-message']
      const baseError = zodErrorPart(errorMessage)
      const lengthMessage = current['x-length-message']
      const minItemsMessage = current['x-minItems-message'] ?? lengthMessage
      const minError = zodErrorPart(minItemsMessage)
      const maxItemsMessage = current['x-maxItems-message'] ?? lengthMessage
      const maxError = zodErrorPart(maxItemsMessage)
      const fixedItemsMessage = minItemsMessage ?? maxItemsMessage
      const fixedItemsError = zodErrorPart(fixedItemsMessage)
      const uniqueMessage = current['x-uniqueItems-message']
      const uniqueError = zodErrorPart(uniqueMessage)
      // v3.0: contains / minContains / maxContains as separate refines for
      // independent error messages (silent-bug fix).
      const containsChain = (() => {
        const containsSchema = current.contains
        // `contains: false` is a schema too: no element meets it.
        if (containsSchema === undefined) return ''
        const containsZod = readValue(containsSchema, elementRead(current, options?.definitions))
        const minC = current.minContains
        const maxC = current.maxContains
        const fallback = current['x-contains-message'] ?? errorMessage
        const parts: string[] = []
        if (minC === undefined && maxC === undefined) {
          const containsArg = zodErrorPart(fallback)
          parts.push(
            `.refine((val)=>{const Schema=${containsZod};return val.some((item)=>Schema.safeParse(item).success)}${containsArg})`,
          )
        } else {
          const effectiveMin = minC ?? 1
          if (effectiveMin > 0) {
            const minContainsMessage = current['x-minContains-message'] ?? fallback
            const minContainsArg = zodErrorPart(minContainsMessage)
            parts.push(
              `.refine((val)=>{const Schema=${containsZod};return val.filter((item)=>Schema.safeParse(item).success).length>=${effectiveMin}}${minContainsArg})`,
            )
          }
          if (maxC !== undefined) {
            const maxContainsMessage = current['x-maxContains-message'] ?? fallback
            const maxContainsArg = zodErrorPart(maxContainsMessage)
            parts.push(
              `.refine((val)=>{const Schema=${containsZod};return val.filter((item)=>Schema.safeParse(item).success).length<=${maxC}}${maxContainsArg})`,
            )
          }
        }
        return parts.join('')
      })()
      if (current.prefixItems !== undefined && current.prefixItems.length > 0) {
        // A position `minItems` does not reach may be left out, and the elements after the
        // prefix are the rest argument: `items`, `unevaluatedItems`, or any value (#328).
        const shape = tupleShape(current)
        const items = shape.prefix.map((s, i) => {
          const item = zod(s, rootName, isZod, options)
          return i < shape.required ? item : `${item}.optional()`
        })
        const { restMessage } = shape
        const rest =
          shape.rest === 'closed'
            ? undefined
            : shape.rest === 'open'
              ? 'z.unknown()'
              : zod(shape.rest, rootName, isZod, options)
        const tupleArgs = rest ? `[${items.join(',')}],${rest}` : `[${items.join(',')}]`
        const tupleError =
          shape.rest !== 'closed' || restMessage === undefined || restMessage === errorMessage
            ? baseError
            : `,{error:(issue)=>issue.code==='too_big'?${issueMessageExpression(restMessage)}:${errorMessage ? issueMessageExpression(errorMessage) : 'undefined'}}`
        const tupleLength = [
          ...(shape.min === undefined
            ? []
            : [
                minError === ''
                  ? zodIssueCheck(
                      `val.length>=${shape.min}`,
                      `code:'too_small',origin:'array',minimum:${shape.min},inclusive:true`,
                    )
                  : `.refine((val)=>val.length>=${shape.min}${minError})`,
              ]),
          ...(shape.max === undefined
            ? []
            : [
                maxError === ''
                  ? zodIssueCheck(
                      `val.length<=${shape.max}`,
                      `code:'too_big',origin:'array',maximum:${shape.max},inclusive:true`,
                    )
                  : `.refine((val)=>val.length<=${shape.max}${maxError})`,
              ]),
        ].join('')
        const tupleExpr = `z.tuple(${tupleArgs}${tupleError})${tupleLength}${containsChain}`
        const prefixItemsMessage = current['x-prefixItems-message']
        const restIssue =
          restMessage === undefined || shape.rest === 'closed'
            ? undefined
            : { from: shape.prefix.length, message: restMessage }
        const wrapped =
          prefixItemsMessage || restIssue
            ? nestedIssueMessageWrap(tupleExpr, prefixItemsMessage, restIssue)
            : tupleExpr
        return readonly(zodWrap(wireArray(wrapped), current))
      }
      // An `items` list is `prefixItems` by now (`sanitizeSchema`, #297); see `itemsSchemaOf`.
      // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
      const element = arrayElementOf(current)
      const item =
        element.schema === false
          ? 'z.never()'
          : element.schema === undefined
            ? 'z.any()'
            : zod(element.schema, rootName, isZod, options)
      const itemsMessage = element.message
      const arrayBase = `z.array(${item}${baseError})`
      const base = itemsMessage ? nestedIssueMessageWrap(arrayBase, itemsMessage) : arrayBase
      // `uniqueItems` compares the elements as JSON does (#641): scalars through a `Set`, and
      // an object or an array by its content, on the input when reading may change it.
      const isUniqueOnInput =
        current.uniqueItems === true && !readsItemsAsSent(current, options?.definitions)
      const uniqueTest = hasScalarItems(current, options?.definitions)
        ? 'new globalThis.Set(val).size===val.length'
        : uniqueElementsTest('val')
      const unique =
        current.uniqueItems === true && !isUniqueOnInput
          ? `.refine((val)=>${uniqueTest}${uniqueError})`
          : ''
      const { minItems, maxItems } = current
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
      return readonly(zodWrap(wireArray(checked), current))
    }

    if (types.includes('object')) {
      return readonly(zodWrap(object(current, rootName, isZod, options), current))
    }
    if (types.includes('date')) {
      const errorMessage = current['x-error-message']
      const errorArg = errorMessage ? zodError(errorMessage) : ''
      const coercePrefix = current['x-coerce'] === true || isStringWireParam ? 'coerce.' : ''
      return zodWrap(`z.${coercePrefix}date(${errorArg})`, current)
    }
    if (types.length === 1 && types[0] === 'null') {
      const errorMessage = current['x-error-message']
      const errorArg = errorMessage ? zodError(errorMessage) : ''
      return zodWrap(`z.null(${errorArg})`, current, { nullSchema: true })
    }

    // An `allOf` member that is only `additionalProperties` still constrains every value.
    if (typeof current.additionalProperties === 'object') {
      return readonly(zodWrap(object(current, rootName, isZod, options), current))
    }
    // Keywords of one type, with no `type`, hold only when the value has that type (#170, #465).
    const objectRefines = isUntypedObjectCheck(current)
      ? untypedObjectChecks(current).map((check) => {
          const guard = "typeof val!=='object'||val===null||globalThis.Array.isArray(val)"
          const inner = zod(check.schema, rootName, isZod, options)
          return check.message === undefined
            ? zodForwardCheck(guard, inner)
            : `.refine((val)=>${guard}||${inner}.safeParse(val).success${zodErrorPart(check.message)})`
        })
      : []
    const message = current['x-error-message']
    const valueChecks = untypedChecks(current).map((check) => ({
      guard: untypedGuard(check.kind, 'val'),
      inner: zod(check.schema, rootName, isZod, options),
    }))
    const refines = [
      ...objectRefines,
      ...(message === undefined
        ? valueChecks.map(({ guard, inner }) => zodForwardCheck(guard, inner))
        : valueChecks.length === 0
          ? []
          : [
              `.refine((val)=>${valueChecks.map(({ guard, inner }) => `(${guard}||${inner}.safeParse(val).success)`).join('&&')}${zodErrorPart(message)})`,
            ]),
    ]
    return zodWrap(`z.any()${refines.join('')}`, current)
  }

  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const inner = zod(schema, rootName, isZod, withoutParameterSerialization(options))
    return parameter(schema, inner, options)
  }
  const expression = node(schema)
  const isWireCoerced = isStringWireLocation(options?.paramIn) && schema['x-coerce'] !== false
  if (!isWireCoerced || !isNullTextRead(schema)) return expression
  const nullFirst = isNullMatchedFirst(schema) ? expression : `${expression}.nullable()`
  return `z.preprocess(${wireNullText('val')},${nullFirst})`
}
