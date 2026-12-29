import {
  DEFAULT_ROOT_NAME,
  INTEGER_WIRE_PATTERN,
  NUMBER_WIRE_PATTERN,
  STRINGBOOL_PATTERN,
  STRINGBOOL_TRUTHY_PATTERN,
} from '../../../constants/index.js'
import {
  hasFixedItemCount,
  isDefaultOnlyMember,
  isFalseSchema,
  isNullable,
  isNullTypeMember,
  isPlainObject,
  isPrimitive,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
  isInt64,
} from '../../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../../helper/bigint.js'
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
  foldAllOfMembers,
  hasParameterSerialization,
  impliedWireType,
  isKeywordOnlyMember,
  isTypelessMember,
  keywordsBesideUnion,
  isNullTextRead,
  isPrimitiveUnion,
  itemsSchemaOf,
  isBigintFormat,
  conditionalOutsideObject,
  jsLiteral,
  notPredicate,
  soleKeyword,
  valueListLiteral,
  isJsonParameter,
  jsonTextBody,
  parameterReaders,
  refTarget,
  regexSource,
  unionPrimitiveTypes,
  valibotWrap as _valibotWrap,
  wireArrayOnce,
  wireNumericKind,
  mixedWireTexts,
  mixedWireRead,
  mixedBigintRead,
  isShadowedWireDefault,
  shadowedWireMembers,
  shadowedDefaultMember,
  textShadowedMemberValues,
  wireContainerDefault,
  wireInputOf,
  withoutParameterSerialization,
  evaluatedProperties,
  isInputChecked,
  isEvaluatedKeyExpression,
  unlessEvaluated,
  discriminatedMembers,
  serializeJSValue,
  wireDocument,
  leadingStringSchema,
  untypedObjectChecks,
  tupleShape,
  untypedChecks,
  untypedGuard,
  sanitizeSchema,
  isValibotTransformAction,
  readCodeExtension,
  typeBesideUnion,
  hasScalarItems,
  readsItemsAsSent,
  uniqueElementsTest,
  arrayElementOf,
  coerceDefault,
  issueMessageExpression,
  valibotError,
  valibotErrorPart,
  makeSafeKey,
  valibotInt64Input,
  valibotIntersectionMember,
  valibotWireNumberMetadata,
  withKeysOfNot,
  elementRead,
  withHeldObjectType,
} from '../../../helper/index.js'
import type { ValibotWrapOptions } from '../../../helper/index.js'
import { regexScope } from '../../../helper/regex.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { normalizeTypes } from '../../../utils/index.js'
import { _enum } from './enum.js'
import { integer } from './integer.js'
import { number } from './number.js'
import { object } from './object.js'
import { string } from './string.js'

/**
 * Generate Valibot schema code from JSON Schema.
 *
 * @example
 * ```ts
 * valibot({ type: 'string' }, 'MySchema') // 'v.string()'
 * ```
 */
export function valibot(
  schema: JSONSchema,
  rootName: string = DEFAULT_ROOT_NAME,
  isValibot = false,
  options?: EmitOptions,
): string {
  /** Whether pipe items that read wire text document the value ahead of their transform. */
  function isSelfDocumented(items: readonly string[] | undefined) {
    return items?.some((item) => item.startsWith('v.metadata(')) === true
  }

  /** `inner` with `prefix` ahead of it in one pipe: an existing pipe is opened, not nested. */
  function prependPipe(prefix: readonly string[], inner: string) {
    if (inner.startsWith('v.pipe(') && inner.endsWith(')')) {
      const body = inner.slice('v.pipe('.length, -1)
      return `v.pipe(${prefix.join(',')},${body})`
    }
    return `v.pipe(${prefix.join(',')},${inner})`
  }

  /** `inner` with `actions` after it in one pipe: an existing pipe is opened, not nested. */
  function appendPipe(inner: string, actions: readonly string[]) {
    if (inner.startsWith('v.pipe(') && inner.endsWith(')')) {
      const body = inner.slice('v.pipe('.length, -1)
      return `v.pipe(${body},${actions.join(',')})`
    }
    return `v.pipe(${inner},${actions.join(',')})`
  }

  /** A reader as a pipe item: an arrow is a `v.transform`, and a pipe item (the JSON reader, which can fail) is kept. */
  function transformItem(reader: string) {
    return reader.startsWith('v.') ? reader : `v.transform(${reader})`
  }

  /**
   * `inner` read after `readers`, each a `(input) => ...` arrow over the raw value, in one
   * pipe: a schema may follow a transform, so an inner pipe is opened rather than nested.
   */
  function preprocess(readers: readonly string[], inner: string) {
    if (readers.length === 0) return inner
    return prependPipe(['v.unknown()', ...readers.map(transformItem)], inner)
  }

  /** The pipe items reading the boolean spellings of the wire into a boolean, as `z.stringbool()` reads them. */
  function stringboolItems(errorArg: string) {
    return [
      `v.string(${errorArg})`,
      `v.regex(${regexSource(STRINGBOOL_PATTERN)}${errorArg ? `,${errorArg}` : ''})`,
      `v.transform((input)=>${regexSource(STRINGBOOL_TRUTHY_PATTERN)}.test(input))`,
    ]
  }

  function elementMessageWrap(inner: string, msg: string) {
    const msgExpr = issueMessageExpression(msg)
    return `v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(${inner},dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:${msgExpr},path:issue.path})}else{addIssue({message:issue.message})}}}}),${inner})`
  }

  /** The path item of the key `k` of the object `o`, whose value is `val`. */
  const KEY_PATH =
    "{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}"

  /** Add a key's issues (`result`) to the raw check, under that key. */
  function forwardKeyIssues(message: string | undefined) {
    return `for(const issue of result.issues){addIssue({message:${message === undefined ? 'issue.message' : JSON.stringify(message)},path:[${KEY_PATH},...(issue.path??[])]})}`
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
          `if(${regexes.name(pattern)}.test(k)){const result=v.safeParse(${valibot(propSchema, rootName, isValibot, options)},val);if(!result.success){${forwardKeyIssues(patternMessage)}}}`,
      )
      .join('')
    const message = owner['x-unevaluatedProperties-message'] ?? owner['x-error-message']
    const unevaluatedCheck =
      evaluated === undefined
        ? ''
        : unlessEvaluated(
            isEvaluatedKeyExpression(evaluated, 'k', regexes),
            unevaluatedSchema === undefined
              ? // With no message of the schema's, the issue Valibot's own `strictObject` reports for a
                // key it does not know: `Invalid key: Expected never but received "k"`.
                `addIssue({${message === undefined ? `label:'key',input:k,expected:'never',received:globalThis.JSON.stringify(k)` : `message:${JSON.stringify(message)}`},path:[${KEY_PATH}]})`
              : `const result=v.safeParse(${valibot(unevaluatedSchema, rootName, isValibot, options)},val);if(!result.success){${forwardKeyIssues(message)}}`,
          )
    return `v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;${regexes.declare()}for(const [k,val] of globalThis.Object.entries(o)){${patternChecks}${unevaluatedCheck}}}),${inner})`
  }

  /**
   * The `not` predicate of an inner schema beside the keywords of `beside`, as the source of an
   * `(input) => ...` arrow, or `undefined` when the inner schema has none this generator can
   * express.
   */
  function valibotNotPredicate(inner: JSONSchema, beside: JSONSchema, isJoined = false) {
    const bigint = isBigintFormat(beside)
    const sole = soleKeyword(inner)
    // What a combinator reads (`isJoined`) has the types of its members, and TypeScript refuses
    // to compare it with a value none of them has, so it is compared as `unknown` there.
    const isWidened = isJoined && (sole === 'const' || sole === 'enum')
    const value = isWidened ? '(input as unknown)' : 'input'
    const shared = notPredicate(inner, value, 'input', bigint)
    if (shared !== undefined) return shared
    if (sole === 'enum' && inner.enum?.every(isPrimitive) === true) {
      // `Array<string>.includes(unknown)` is a type error (the custom predicate's
      // `input` is `unknown`); compare via `.some(===)` which accepts any operand.
      return `(input) => !${valueListLiteral(inner.enum, bigint)}.some((item) => item === ${value})`
    }
    // An inner schema read as any value (an unknown keyword, a `format` with no type) is
    // left out: refusing every value for a keyword it cannot check would be worse.
    const innerExpr = readValue(inner, beside)
    return innerExpr === 'v.any()'
      ? undefined
      : `(input) => !v.safeParse(${innerExpr},input).success`
  }

  /** A schema that checks a value the node has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema, read: JSONSchema) {
    const [member, memberOptions] = onReadValue(
      onBigints(schemaOfValue, read, options?.definitions),
      options,
    )
    return valibot(member, rootName, isValibot, memberOptions)
  }

  /** A keyword-only `allOf` member: the keywords apply when the value has their type. */
  function keywordChecks(member: JSONSchema) {
    return constraintChecks(member, 'input').map(
      ({ predicate, message }) => `v.check((input) => ${predicate}${valibotErrorPart(message)})`,
    )
  }

  function node(current: JSONSchema): string {
    // Valibot has no codec, so the schema that replaces a node is its `x-transform`: a complete
    // schema there (`v.pipe(v.date(), v.transform(...))`) replaces the node, whatever the node
    // is, and a bare `v.transform(...)` action is appended to the node's pipe, as before (#610).
    const replacement = readCodeExtension(current, 'x-transform', options)
    if (replacement !== undefined && !isValibotTransformAction(replacement)) return replacement
    // The boolean schema `false` matches no value, wherever it sits (a property, a member).
    if (isFalseSchema(current)) {
      const message = current['x-not-message'] ?? current['x-error-message']
      return message === undefined ? 'v.never()' : `v.never(${valibotError(message)})`
    }
    // A conditional on a node that is not an object is checked on the value the node read.
    // `v.object({})` takes an array, so a branch that asks for an object alone rules it out.
    const conditional = conditionalOutsideObject(current, options, {
      object: { allOf: [{ not: { type: 'array' } }, { type: 'object' }] },
    })
    if (conditional !== undefined) {
      const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
      const ifSchema = readValue(condition, rest)
      const checks = [
        ...(consequent === undefined
          ? []
          : [
              `v.check((input)=>!v.safeParse(${ifSchema},input).success||v.safeParse(${readValue(consequent, rest)},input).success${valibotErrorPart(thenMessage)})`,
            ]),
        ...(alternative === undefined
          ? []
          : [
              `v.check((input)=>v.safeParse(${ifSchema},input).success||v.safeParse(${readValue(alternative, rest)},input).success${valibotErrorPart(elseMessage)})`,
            ]),
      ]
      // `x-fallback` stands in for a value a branch refuses too, so it goes around the checks.
      const { 'x-fallback': fallback, ...open } = rest
      const checked = appendPipe(node(open), checks)
      return fallback === undefined ? checked : `v.fallback(${checked},${jsLiteral(fallback)})`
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
    if (split2 !== undefined && checkOnly === undefined) {
      return node(split2)
    }
    const isStringWireParam = isStringWireLocation(options?.paramIn)
    const isWireCoerced = isStringWireParam && current['x-coerce'] !== false
    // `v.optional` feeds its default through the schema. A default no wire text reads back as
    // (an enum member a string member spells, #292) is given as the member, which the enum's
    // reader lets through. The enum may sit behind a `$ref` or a combinator, which reads the wire
    // through what it holds whatever `x-coerce` the node itself carries (#415).
    const isTypedDefault = isStringWireParam && isShadowedWireDefault(current, options.definitions)
    const codeExtOpts: ValibotWrapOptions =
      options?.unsafeCodeExtensions === true ? { unsafeCodeExtensions: true } : {}
    // On the wire every node's input is text, so its default is spelled as text, and the
    // text `null` is read ahead of a node that takes `null` but no string. A `$ref`, a
    // combinator and an array read through what they hold (`readers`: the definition, the
    // members, the items), so their default is spelled as text only when those read text and
    // none takes the value, whatever `x-coerce` the node itself carries (#415).
    const wireOptions = (s: JSONSchema, readers: readonly JSONSchema[] | undefined) => {
      if (!isStringWireParam) return {}
      // The default as `valibotWrap` writes it: a union reads it through the member it is for.
      const value =
        s.default === undefined ? undefined : coerceDefault(s, s.default, options.definitions).value
      // An array or object default is spelled scalar by scalar, each for the reader at its
      // place: an element by position (#431), a field by property (#413), and one whose text
      // another member would take as itself (#422).
      const elements =
        typeof value === 'object' && value !== null
          ? wireContainerDefault(readers ?? [s], value, options.definitions)
          : undefined
      const isTextDefault =
        elements !== undefined && elements.kinds.size > 0
          ? elements.kinds.has('text')
          : readers === undefined
            ? s['x-coerce'] !== false
            : wireInputOf(readers, options.definitions, value) === 'text'
      // The text `null` follows the same readers: where they read text, a text `null` would
      // reach them as text and be refused, whatever `x-coerce` the node carries (#436). Where
      // nothing is known of them (a definition not at hand), the node's own `x-coerce` decides.
      const isCoerced = s['x-coerce'] !== false
      const nullInput =
        isNullTextRead(s) && readers !== undefined
          ? wireInputOf(readers, options.definitions)
          : undefined
      const isNullText =
        isNullTextRead(s) &&
        (nullInput === undefined
          ? isCoerced
          : nullInput === 'text' || (nullInput === 'any' && isCoerced))
      return {
        ...(isTextDefault && { stringWire: true }),
        ...(isNullText && { nullText: true }),
        ...(elements?.kinds.has('text') === true && { spelledDefault: elements.value }),
      }
    }
    const valibotWrap = (
      valibotStr: string,
      s: JSONSchema,
      extra?: {
        readonly nullSchema?: boolean
        readonly documented?: boolean
        readonly typedDefault?: boolean
        readonly readers?: readonly JSONSchema[]
      },
    ) =>
      _valibotWrap(valibotStr, s, {
        ...(extra?.nullSchema === true && { nullSchema: true }),
        ...(extra?.typedDefault === true && { typedDefault: true }),
        ...codeExtOpts,
        ...wireOptions(s, extra?.readers),
        // A wire expression that reads its text through a `v.transform` of its own, ahead of
        // any nested schema, is documented: a number, boolean, literal or date read from text,
        // a list split from it, or an object taken from a record with inherited names. An
        // object whose properties alone read text is documented by those properties.
        ...(isWireCoerced &&
          extra?.documented !== true &&
          (valibotStr.startsWith('v.pipe(v.unknown(),v.transform(') ||
            (valibotStr.startsWith('v.pipe(v.string(') && valibotStr.includes('v.transform(')) ||
            (valibotStr.startsWith('v.union([') && valibotStr.includes('v.transform('))) && {
            wireDocument: true,
          }),
        ...(options?.definitions !== undefined && { definitions: options.definitions }),
      })
    // The combinator transforms values, so its output cannot merge with the object member's:
    // the member checks the input and the combinator alone parses it (#261).
    if (checkOnly !== undefined) {
      const member: string = node(checkOnly.objectMember)
      const combinator: string = node(checkOnly.combinator)
      return valibotWrap(
        `v.pipe(v.any(),v.check((input)=>v.safeParse(${member},input).success),${combinator})`,
        checkOnly.outer,
      )
    }
    const readonly = (v: string) => (options?.readonly ? `v.pipe(${v},v.readonly())` : v)
    const wireArray = (v: string) =>
      isStringWireParam ? preprocess([wireArrayOnce('input')], v) : v
    // What reads a literal's input into the literal's type: on the wire the text is coerced,
    // and a 64-bit integer is a bigint wherever it comes from.
    const literalInput = (values: readonly unknown[]) => {
      if (values.every((v) => typeof v === 'number')) {
        if (isInt64(current)) return valibotInt64Input(isWireCoerced)
        if (isWireCoerced) {
          const kind = wireNumericKind(current, values)
          const pattern = regexSource(
            kind === 'integer' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN,
          )
          return [
            'v.string()',
            `v.regex(${pattern})`,
            valibotWireNumberMetadata(kind, current, values),
            'v.transform((input)=>globalThis.Number(input))',
          ]
        }
      }
      if (isWireCoerced && values.every((v) => typeof v === 'boolean')) return stringboolItems('')
      const texts = isWireCoerced ? mixedWireTexts(values) : undefined
      if (texts !== undefined && texts.length > 0) {
        // A member no text reads as can only arrive as itself, as a default given beside the
        // enum, beside a `$ref` to it or on an `allOf` or union holding it does, so the read
        // takes it too.
        return [
          shadowedWireMembers(values).length > 0 ? 'v.unknown()' : 'v.string()',
          `v.transform((input)=>${mixedWireRead(texts, 'input', isInt64(current))})`,
        ]
      }
      // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
      const read = !isWireCoerced && isInt64(current) ? mixedBigintRead(values, 'input') : undefined
      if (read !== undefined) return ['v.unknown()', `v.transform((input)=>${read})`]
      return undefined
    }
    // A union tries its members in order, so a member that reads a value from a text an earlier
    // member reads first (`shadowed`) also takes that value as itself: that is how a default given
    // as it arrives (#409, #423).
    // The same for the member the union's own default is for, when an earlier member reads the
    // default's text as another value (#435, #439): a type member, whose values can't be listed.
    const shadowedMembers = (members: readonly JSONSchema[], written: unknown) => {
      const listed = textShadowedMemberValues(members, options?.definitions)
      const own = shadowedDefaultMember(members, written, options?.definitions)
      const isListed =
        own !== undefined &&
        listed.some((each) => each.member === own.member && each.value === own.value)
      return own === undefined || isListed ? listed : [...listed, own]
    }
    const unionMember = (
      s: JSONSchema,
      shadowed: readonly {
        readonly member: JSONSchema
        readonly value: unknown
        readonly isBigint?: boolean
      }[],
    ) => {
      const member = valibot(s, rootName, isValibot, options)
      const literals = shadowed
        .filter((each) => each.member === s)
        .map(({ value, isBigint }) =>
          isBigint === true && typeof value === 'number'
            ? `v.literal(${bigintValueLiteral(value)})`
            : `v.literal(${JSON.stringify(value)})`,
        )
      return literals.length === 0 ? member : `v.union([${[member, ...literals].join(',')}])`
    }

    if (current.$ref) {
      // The expression a `$ref` names, bare: the caller wraps it once with what the node
      // itself carries, a `default` or `nullable` beside the `$ref` included.
      const ref = (s: JSONSchema) => {
        if (s.$ref === undefined) return 'v.any()'
        const target = refTarget(s.$ref, rootName, isValibot, options)
        if (target.kind === 'lazy') {
          // In a document only a name declared after this one is read through `v.lazy`.
          const bare = options?.cyclicRefs !== undefined && !options.cyclicRefs.has(target.name)
          return bare ? target.name : `v.lazy(() => ${target.name})`
        }
        if (target.kind === 'value') return target.name
        return target.kind === 'unknown' ? 'v.unknown()' : 'v.any()'
      }
      const items = itemsSchemaOf(current.items)
      if (current.type === 'array' && items?.$ref) {
        // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
        // `allOf` of the reference and the array, so the node keeps its default, its wrappers
        // and, on the string wire, the read of a parameter sent once (#432). A document
        // reaches a generator in that form already (#466); this is a node handed over as is.
        return valibot(sanitizeSchema(current), rootName, isValibot, options)
      }
      return valibotWrap(ref(current), current, {
        typedDefault: isTypedDefault,
        readers: [current],
      })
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

    // The `not` beside a combinator holds for the value that was sent (#723). A member may leave
    // out a key of it or read it into another value, so there the input is checked ahead of the
    // combinator. Where reading hands the value back it is checked after, and the schema keeps
    // its input type. On the string wire the input is text, so the value read from it is checked (#724).
    const notCheck = (combinator: string, members: readonly JSONSchema[]) => {
      const { not: inner, ...beside } = current
      if (!isPlainObject(inner)) return combinator
      const isJoined = isStringWireParam || isReadAsSent(members, options?.definitions)
      const predicate = valibotNotPredicate(inner, beside, isJoined)
      if (predicate === undefined) return combinator
      const check = `v.check(${predicate}${valibotErrorPart(current['x-not-message'])})`
      return isJoined
        ? appendPipe(combinator, [check])
        : prependPipe(['v.unknown()', check], combinator)
    }
    // On the string wire the keywords of a number and a string beside a union are checked on the
    // value it reads from the text, as the members of an `allOf` check it there (#845).
    const wireKeywords = isStringWireParam ? keywordsBesideUnion(current) : undefined
    const keywordCheck = (combinator: string) =>
      wireKeywords === undefined ? combinator : appendPipe(combinator, keywordChecks(wireKeywords))

    if (current.oneOf) {
      if (current.oneOf.length === 0) return valibotWrap('v.any()', current, { readers: [] })
      const discriminator = current.discriminator?.propertyName
      const hasRefOrAllOf = current.oneOf.some((s) => s.$ref !== undefined || s.allOf !== undefined)
      // A union behind a check on its input is no object a discriminated union can read (#381).
      const isDiscriminable = !hasRefOrAllOf && !current.oneOf.some(isInputChecked)
      // A referenced member is held to the discriminator values that select it, so members
      // that overlap (subtypes of one base) do not both match.
      const discriminated = hasRefOrAllOf
        ? discriminatedMembers(current, current.oneOf, options?.definitions)
        : undefined
      const shadowed = isStringWireParam ? shadowedMembers(current.oneOf, current.default) : []
      const schemas = current.oneOf.map((s, i) => {
        const member = unionMember(s, shadowed)
        const values = discriminated?.members[i]?.values
        if (discriminated === undefined || values === undefined) return member
        // Valibot's objects do not read `__proto__`, and an entry of that name would be the
        // entries' prototype, not a key: the members are told apart by their own shapes (#250).
        if (discriminated.propertyName === '__proto__') return member
        const literal =
          values.length === 1
            ? `v.literal(${JSON.stringify(values[0])})`
            : `v.picklist(${JSON.stringify(values)})`
        return `v.intersect([${member},v.object({${makeSafeKey(discriminated.propertyName)}:${literal}})])`
      })
      const oneOfMessage = current['x-oneOf-message'] ?? current['x-error-message']
      const errorPart = valibotErrorPart(oneOfMessage)
      const expr =
        discriminator && isDiscriminable && discriminator !== '__proto__'
          ? `v.variant(${JSON.stringify(discriminator)},[${schemas.join(',')}]${errorPart})`
          : `v.union([${schemas.join(',')}]${errorPart})`
      return valibotWrap(
        notCheck(keywordCheck(objectKeysCheck(expr, current)), current.oneOf),
        current,
        {
          typedDefault: isTypedDefault,
          readers: [
            { oneOf: current.oneOf, ...(current['x-coerce'] === false && { 'x-coerce': false }) },
          ],
        },
      )
    }

    if (current.anyOf) {
      if (current.anyOf.length === 0) return valibotWrap('v.any()', current, { readers: [] })
      const shadowed = isStringWireParam ? shadowedMembers(current.anyOf, current.default) : []
      const schemas = current.anyOf.map((s) => unionMember(s, shadowed))
      const anyOfMessage =
        current['x-implication-message'] ?? current['x-anyOf-message'] ?? current['x-error-message']
      const errorPart = valibotErrorPart(anyOfMessage)
      return valibotWrap(
        notCheck(
          keywordCheck(objectKeysCheck(`v.union([${schemas.join(',')}]${errorPart})`, current)),
          current.anyOf,
        ),
        current,
        {
          typedDefault: isTypedDefault,
          readers: [
            { anyOf: current.anyOf, ...(current['x-coerce'] === false && { 'x-coerce': false }) },
          ],
        },
      )
    }

    if (current.allOf) {
      if (current.allOf.length === 0) return valibotWrap('v.any()', current, { readers: [] })
      const nullable = isNullable(current) || current.allOf.some(isNullTypeMember)
      // A default in a member of its own is the node's, as one beside the `allOf` is (and wins
      // over that one, as in Zod), so it is wrapped the same way, with the keywords beside the
      // `allOf` (#412). `v.optional` feeds it through the members, which decide whether it is
      // spelled as text on the wire (#406).
      const defaultValue = current.allOf.find(isDefaultOnlyMember)?.default
      const merged: JSONSchema = {
        ...current,
        nullable,
        ...(defaultValue !== undefined && { default: defaultValue }),
      }
      const holdsBigint = (member: JSONSchema) =>
        bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined
      const members = foldAllOfMembers(
        current.allOf.filter((s) => !isShapelessMember(s)),
        isWireCoerced,
        holdsBigint,
        options?.definitions,
      )
      // The members that read the input: a keyword-only one stays a check, which takes any value.
      const readers = members.filter((member) => !isKeywordOnlyMember(member))
      const [reader] = readers
      // A 64-bit member gives a bigint, and an intersection cannot merge it with the number a
      // keyword-only member passes through, so the keywords are checked on what it gives (#402).
      const schemas =
        reader !== undefined && readers.length === 1 && members.length > 1 && holdsBigint(reader)
          ? [
              `v.pipe(${valibot(reader, rootName, isValibot, options)},${members
                .filter(isKeywordOnlyMember)
                .flatMap((member) => keywordChecks(member))
                .join(',')})`,
            ]
          : members.map((s) =>
              isKeywordOnlyMember(s)
                ? `v.pipe(v.any(),${keywordChecks(s).join(',')})`
                : valibot(s, rootName, isValibot, options),
            )
      if (schemas.length === 0) {
        return valibotWrap(notCheck('v.any()', members), merged, { readers })
      }
      // A member that says nothing of the value's type is typed `unknown`, so the intersection
      // keeps the type of the others; with no other, it keeps its own (#847).
      const isTyped = members.some((member) => !isTypelessMember(member))
      const intersected =
        schemas.length === 1 && schemas[0] !== undefined
          ? schemas[0]
          : `v.intersect([${schemas.map((code, index) => (isTyped ? valibotIntersectionMember(code, members[index]) : code)).join(',')}])`
      const allOfMessage = current['x-allOf-message']
      const baseResult = allOfMessage
        ? (() => {
            const msgExpr = issueMessageExpression(allOfMessage)
            return `v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(${intersected},dataset.value);if(!result.success){for(const issue of result.issues){addIssue({message:${msgExpr},path:issue.path})}}}),${intersected})`
          })()
        : intersected
      const checked = notCheck(objectKeysCheck(baseResult, current), members)
      return valibotWrap(checked, merged, {
        typedDefault: isStringWireParam && isShadowedWireDefault(merged, options.definitions),
        readers,
      })
    }

    if (current.not) {
      const { not: inner, ...withoutNot } = current
      // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
      if (typeof inner !== 'object' || inner === null) return valibotWrap('v.any()', current)
      const notMessage = current['x-not-message']
      const errorPart = valibotErrorPart(notMessage)
      const predicate = valibotNotPredicate(inner, withoutNot)
      // The keywords beside `not` still hold, with or without a `type` among them (#653): the
      // predicate narrows what they take, not any value. Beside nothing that takes fewer values
      // than any, the node is the predicate alone.
      const base = valibot(withKeysOfNot(withoutNot, inner), rootName, isValibot, options)
      if (withoutNot.type !== undefined || base !== valibotWrap('v.any()', withoutNot)) {
        return predicate ? appendPipe(base, [`v.check(${predicate}${errorPart})`]) : base
      }
      if (predicate) return valibotWrap(`v.custom<unknown>(${predicate}${errorPart})`, current)
      return valibotWrap('v.any()', current)
    }

    if (current.const !== undefined) {
      // v3.0: x-const-message overrides x-error-message for `const` mismatch.
      const value = current.const
      const constMessage = current['x-const-message'] ?? current['x-error-message']
      const msgArg = constMessage ? valibotError(constMessage) : ''
      const errorPart = msgArg ? `,${msgArg}` : ''
      // `v.literal` only accepts string/number/boolean. `null` maps to `v.null()`,
      // and array/object consts to a deep-equality `v.custom` (mirrors zod's
      // `z.custom<T>()` fallback) since Valibot has no literal for them.
      if (value === null) return valibotWrap(`v.null(${msgArg})`, current)
      const literal =
        typeof value === 'number' && isInt64(current)
          ? `v.literal(${bigintValueLiteral(value)}${errorPart})`
          : isPrimitive(value)
            ? `v.literal(${JSON.stringify(value)}${errorPart})`
            : `v.custom<${JSON.stringify(value)}>((input) => ${deepEqualExpression(value, 'input')}${errorPart})`
      const input = literalInput([value])
      return valibotWrap(input ? prependPipe(input, literal) : literal, current, {
        documented: isSelfDocumented(input),
      })
    }
    if (current.enum) {
      const values = current.enum.filter((value) => value !== null)
      const input = values.length > 0 ? literalInput(values) : undefined
      if (input === undefined) {
        return valibotWrap(_enum(enumWithoutWrappedNull(current)), current, {
          typedDefault: isTypedDefault,
        })
      }
      // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
      const hasNull = values.length < current.enum.length
      const piped = prependPipe(input, _enum({ ...current, enum: values }))
      return valibotWrap(
        hasNull && !isNullable(current) ? `v.nullable(${piped})` : piped,
        current,
        {
          documented: !hasNull && isSelfDocumented(input),
          typedDefault: isTypedDefault,
        },
      )
    }
    if (current.properties) {
      return readonly(valibotWrap(object(current, rootName, isValibot, options), current))
    }

    const types = normalizeTypes(current.type)
    const primitive = (primitiveType: string) => {
      if (primitiveType === 'string') return string(current)
      if (primitiveType === 'number') return number(current, { wire: isWireCoerced })
      if (primitiveType === 'integer') return integer(current, { wire: isWireCoerced })
      if (primitiveType !== 'boolean') return undefined
      const errorMessage = current['x-error-message']
      const errorArg = errorMessage ? valibotError(errorMessage) : ''
      // The boolean spellings of the wire, read into a boolean as `z.stringbool()` reads them.
      return isWireCoerced
        ? `v.pipe(${stringboolItems(errorArg).join(',')})`
        : `v.boolean(${errorArg})`
    }
    if (isPrimitiveUnion(types, isWireCoerced)) {
      const members = unionPrimitiveTypes(types, isWireCoerced)
        .map(primitive)
        .filter((m) => m !== undefined)
      const message = valibotErrorPart(current['x-error-message'])
      return valibotWrap(`v.union([${members.join(',')}]${message})`, current)
    }
    for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
      if (!types.includes(primitiveType)) continue
      const expression = primitive(primitiveType)
      // A wire number documents itself (`valibotWireNumberMetadata`) ahead of its transform.
      const documented =
        primitiveType === 'number' ||
        (primitiveType === 'integer' && !isInt64(current) && current.format !== 'bigint')
      if (expression !== undefined) return valibotWrap(expression, current, { documented })
    }

    if (types.includes('array')) {
      // v3.0: contains / minContains / maxContains as separate checks
      const containsActions = (() => {
        const contains = current.contains
        // `contains: false` is a schema too: no element meets it.
        if (contains === undefined) return []
        const containsSchema = readValue(contains, elementRead(current, options?.definitions))
        const minC = current.minContains
        const maxC = current.maxContains
        const errorMessage = current['x-error-message']
        const fallback = current['x-contains-message'] ?? errorMessage
        const out: string[] = []
        if (minC === undefined && maxC === undefined) {
          const containsArg = valibotErrorPart(fallback)
          out.push(
            `v.check((input)=>input.some((item)=>v.safeParse(${containsSchema},item).success)${containsArg})`,
          )
        } else {
          const effectiveMin = minC ?? 1
          if (effectiveMin > 0) {
            const minContainsMessage = current['x-minContains-message'] ?? fallback
            const minContainsArg = valibotErrorPart(minContainsMessage)
            out.push(
              `v.check((input)=>input.filter((item)=>v.safeParse(${containsSchema},item).success).length>=${effectiveMin}${minContainsArg})`,
            )
          }
          if (maxC !== undefined) {
            const maxContainsMessage = current['x-maxContains-message'] ?? fallback
            const maxContainsArg = valibotErrorPart(maxContainsMessage)
            out.push(
              `v.check((input)=>input.filter((item)=>v.safeParse(${containsSchema},item).success).length<=${maxC}${maxContainsArg})`,
            )
          }
        }
        return out
      })()
      if (current.prefixItems !== undefined && current.prefixItems.length > 0) {
        // The elements after the prefix are the rest (`items`, `unevaluatedItems`, or any
        // value): `v.strictTuple` allows none, `v.looseTuple` any, `v.tupleWithRest` a schema.
        // Valibot fills a position left out with `undefined`, so an array shorter than the
        // prefix is a tuple of its own, down to the length `minItems` asks for (#328).
        const shape = tupleShape(current)
        const items = shape.prefix.map((s) => valibot(s, rootName, isValibot, options))
        const { restMessage } = shape
        const nodeArg = valibotErrorPart(current['x-error-message'])
        const restSchema =
          typeof shape.rest === 'object'
            ? valibot(shape.rest, rootName, isValibot, options)
            : undefined
        const full =
          shape.rest === 'closed'
            ? `v.strictTuple([${items.join(',')}]${nodeArg})`
            : restSchema === undefined
              ? `v.looseTuple([${items.join(',')}]${nodeArg})`
              : `v.tupleWithRest([${items.join(',')}],${restSchema}${nodeArg})`
        const shorter = items
          .map((_, length) => length)
          .filter((length) => length >= shape.required)
          .toReversed()
          .map((length) => `v.strictTuple([${items.slice(0, length).join(',')}])`)
        const positions =
          shorter.length === 0 ? full : `v.union([${[full, ...shorter].join(',')}]${nodeArg})`
        const lengths = [
          ...(shape.min === undefined
            ? []
            : [
                `v.minLength(${shape.min}${valibotErrorPart(current['x-minItems-message'] ?? current['x-length-message'])})`,
              ]),
          ...(shape.max === undefined
            ? []
            : [
                `v.maxLength(${shape.max}${valibotErrorPart(current['x-maxItems-message'] ?? current['x-length-message'])})`,
              ]),
          ...containsActions,
        ]
        const tupleExpr =
          lengths.length === 0 ? positions : `v.pipe(${positions},${lengths.join(',')})`
        const prefixItemsMessage = current['x-prefixItems-message']
        const wrapped = prefixItemsMessage
          ? elementMessageWrap(tupleExpr, prefixItemsMessage)
          : tupleExpr
        // The union of the lengths reports its own issue for any element, so the elements after
        // the prefix are checked ahead of it.
        const restTest =
          restSchema === undefined
            ? `input.length<=${shape.prefix.length}`
            : `input.slice(${shape.prefix.length}).every((item)=>v.safeParse(${restSchema},item).success)`
        const checked =
          restMessage === undefined
            ? wrapped
            : `v.pipe(v.unknown(),v.check((input)=>!globalThis.Array.isArray(input)||${restTest}${valibotErrorPart(restMessage)}),${wrapped})`
        return readonly(valibotWrap(wireArray(checked), current, { readers: [current] }))
      }
      // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
      const element = arrayElementOf(current)
      const items =
        element.schema === false
          ? 'v.never()'
          : element.schema === undefined
            ? 'v.any()'
            : valibot(element.schema, rootName, isValibot, options)
      const itemsMessage = element.message
      // The node's message is the array's own (a value that is no array), and what a keyword
      // with no message of its own reports (#358).
      const nodeMessage = current['x-error-message']
      const arrayBase = `v.array(${items}${valibotErrorPart(nodeMessage)})`
      const base = itemsMessage ? elementMessageWrap(arrayBase, itemsMessage) : arrayBase
      const isFixedLength = hasFixedItemCount(current)
      // Per-keyword messages
      const lengthMessage = current['x-length-message']
      const minItemsMessage = current['x-minItems-message'] ?? lengthMessage ?? nodeMessage
      const minArg = valibotErrorPart(minItemsMessage)
      const maxItemsMessage = current['x-maxItems-message'] ?? lengthMessage ?? nodeMessage
      const maxArg = valibotErrorPart(maxItemsMessage)
      const tupleItemsMessage = minItemsMessage ?? maxItemsMessage
      const sizeArg = valibotErrorPart(tupleItemsMessage)
      const uniqueItemsMessage = current['x-uniqueItems-message'] ?? nodeMessage
      const uniqueArg = valibotErrorPart(uniqueItemsMessage)
      // `uniqueItems` compares the elements as JSON does (#641): scalars through a `Set`, and
      // an object or an array by its content, on the input when reading may change it.
      const isUniqueOnInput =
        current.uniqueItems === true && !readsItemsAsSent(current, options?.definitions)
      const uniqueTest = hasScalarItems(current, options?.definitions)
        ? 'new globalThis.Set(input).size === input.length'
        : uniqueElementsTest('input')
      // unevaluatedItems is handled in the prefixItems branch; with `items` alone,
      // JSON Schema 2020-12 §11.3 makes the keyword redundant.
      const actions = [
        isFixedLength ? `v.length(${current.minItems}${sizeArg})` : undefined,
        !isFixedLength && typeof current.minItems === 'number'
          ? `v.minLength(${current.minItems}${minArg})`
          : undefined,
        !isFixedLength && typeof current.maxItems === 'number'
          ? `v.maxLength(${current.maxItems}${maxArg})`
          : undefined,
        current.uniqueItems === true && !isUniqueOnInput
          ? `v.check((input) => ${uniqueTest}${uniqueArg})`
          : undefined,
        ...containsActions,
      ].filter((v) => v !== undefined)
      const arrayExpr = actions.length > 0 ? `v.pipe(${base},${actions.join(',')})` : base
      // A value that is no array goes on to the array, which reports it.
      const checked = isUniqueOnInput
        ? prependPipe(
            [
              'v.unknown()',
              `v.check((input) => !globalThis.Array.isArray(input) || ${uniqueTest}${uniqueArg})`,
            ],
            arrayExpr,
          )
        : arrayExpr
      return readonly(valibotWrap(wireArray(checked), current, { readers: [current] }))
    }

    if (types.includes('object')) {
      return readonly(valibotWrap(object(current, rootName, isValibot, options), current))
    }
    if (types.includes('date')) {
      if (isWireCoerced) {
        return valibotWrap(
          `v.pipe(v.string(),v.transform((input)=>new globalThis.Date(input)),v.date())`,
          current,
        )
      }
      return valibotWrap('v.date()', current)
    }
    if (types.length === 1 && types[0] === 'null') {
      return valibotWrap('v.null()', current, { nullSchema: true })
    }

    // An `allOf` member that is only `additionalProperties` still constrains every value.
    if (typeof current.additionalProperties === 'object') {
      return readonly(valibotWrap(object(current, rootName, isValibot, options), current))
    }
    // Keywords of one type, with no `type`, hold only when the value has that type (#170, #465).
    const objectChecks = isUntypedObjectCheck(current)
      ? untypedObjectChecks(current).map(
          (check) =>
            `v.check((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||v.safeParse(${valibot(check.schema, rootName, isValibot, options)},input).success${valibotErrorPart(check.message)})`,
        )
      : []
    const test = untypedChecks(current)
      .map(
        (check) =>
          `(${untypedGuard(check.kind, 'input')}||v.safeParse(${valibot(check.schema, rootName, isValibot, options)},input).success)`,
      )
      .join('&&')
    const checks = [
      ...objectChecks,
      ...(test === ''
        ? []
        : [`v.check((input)=>${test}${valibotErrorPart(current['x-error-message'])})`]),
    ]
    return valibotWrap(
      checks.length > 0 ? `v.pipe(v.any(),${checks.join(',')})` : 'v.any()',
      current,
    )
  }

  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const inner = valibot(schema, rootName, isValibot, withoutParameterSerialization(options))
    const readers = parameterReaders(
      schema,
      options,
      'input',
      `v.rawTransform(({dataset,addIssue,NEVER})=>{const input=dataset.value;${jsonTextBody('input', "addIssue({message:'Invalid JSON'});return NEVER").slice(1)})`,
    )
    // The readers are transforms, where an input-side JSON Schema converter stops, so the
    // spec's own schema goes ahead of them.
    const document =
      readers.length > 0 && isStringWireLocation(options?.paramIn) && schema['x-coerce'] !== false
        ? wireDocument(schema, { keepRootDefault: true })
        : undefined
    if (document === undefined && !isJsonParameter(options)) return preprocess(readers, inner)
    const metadata = document === undefined ? [] : [`v.metadata(${serializeJSValue(document)})`]
    // The node documented itself the same way; once ahead of the readers is enough.
    const lead = leadingStringSchema(inner) ?? 'v.unknown()'
    const ownDocument = `v.pipe(${lead},${metadata.join('')},`
    const body =
      metadata.length > 0 && inner.startsWith(ownDocument)
        ? `v.pipe(${lead},${inner.slice(ownDocument.length)}`
        : inner
    if (isJsonParameter(options)) {
      // A parameter read as JSON takes the value of its schema: the lead is typed as the input
      // of `body`, which an arrow called on it names, and is still `v.unknown()` when it runs,
      // so an input-side JSON Schema converter reads the document after it (#873).
      const input = `v.InferInput<typeof s>${options?.allowEmptyValue === true ? "|''" : ''}`
      const items = [
        `v.unknown() as v.GenericSchema<${input}>`,
        ...metadata,
        ...readers.map(transformItem),
      ]
      return `((s)=>v.pipe(${items.join(',')},s))(${body})`
    }
    return prependPipe(['v.unknown()', ...metadata, ...readers.map(transformItem)], body)
  }
  return node(schema)
}
