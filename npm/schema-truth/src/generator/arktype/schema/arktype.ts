import {
  DEFAULT_ROOT_NAME,
  DEFINITION_REF_PREFIXES,
  QUOTE_OR_BACKSLASH_PATTERN,
  STRINGBOOL_PATTERN,
  STRINGBOOL_TRUTHY_PATTERN,
  READ_VALUE_KEYWORDS,
} from '../../../constants/index.js'
import {
  hasCombinator,
  hasFixedItemCount,
  isArktypeDefinition,
  isArktypeScopeThunk,
  isDeepLocalPointer,
  isFalseSchema,
  isNullable,
  isNullTypeMember,
  isPlainObject,
  isPrimitive,
  isQuoted,
  isRootRef,
  isSchemaList,
  isSchemaObject,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
  isInt64,
} from '../../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../../helper/bigint.js'
import {
  decodePointerToken,
  onBigints,
  onReadValue,
  additionalBesideCombinator,
  objectBesideCombinator,
  checkOnlySplit,
  transformsValues,
  enumWithoutWrappedNull,
  arktypePreprocess,
  arktypeWrap as _arktypeWrap,
  tupleShape,
  constraintChecks,
  foldAllOfMembers,
  hasParameterSerialization,
  impliedWireType,
  isKeywordOnlyMember,
  keywordsBesideUnion,
  isNullMatchedFirst,
  isWireTextNode,
  isNullTextRead,
  isPrimitiveUnion,
  itemsSchemaOf,
  isBigintFormat,
  conditionalOutsideObject,
  notPredicate,
  soleKeyword,
  valueListLiteral,
  isJsonParameter,
  jsonTextBody,
  parameterReaders,
  schemaConstNamer,
  regexSource,
  unionPrimitiveTypes,
  wireArrayOnce,
  wireArrayOrNull,
  wireNullText,
  wireNumericKind,
  mixedWireTexts,
  mixedWireRead,
  mixedBigintRead,
  withoutParameterSerialization,
  evaluatedProperties,
  isEvaluatedKeyExpression,
  combinatorTakesObjectsOnly,
  discriminatedMembers,
  callbackReturn,
  arktypeDeepEqual,
  callbackType,
  arktypeUnionLimit,
  dslNeedsGroup,
  dslUnionMembers,
  untypedObjectChecks,
  untypedChecks,
  untypedGuard,
  sanitizeSchema,
  isChainFragment,
  readCodeExtension,
  typeBesideUnion,
  hasScalarItems,
  uniqueElementsTest,
  resolveOpenAPIRef,
  narrowOr,
  nonEmptyMessage,
  numberMorph,
  bigintMorph,
  isDslLiteralUnion,
  isKeywordDefinition,
  rejectKey,
  objectGuardMember,
  elementRead,
} from '../../../helper/index.js'
import type { ArktypeWrapOptions } from '../../../helper/index.js'
import { literalBody, regexParts, regexScope, withRegex } from '../../../helper/regex.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema, JSONValue } from '../../../parser/index.js'
import { normalizeTypes, safeDecode } from '../../../utils/index.js'
import { _enum } from './enum.js'
import { integer } from './integer.js'
import { number } from './number.js'
import { object } from './object.js'
import { string } from './string.js'

/**
 * Generate ArkType schema code from JSON Schema.
 *
 * @example
 * ```ts
 * arktype({ type: 'string' }, 'MySchema') // '"string"'
 * ```
 */
export function arktype(
  schema: JSONSchema,
  rootName: string = DEFAULT_ROOT_NAME,
  isArktype = false,
  options?: EmitOptions,
): string {
  /**
   * Combine two ArkType expressions.
   *
   * Inside `scope({...})` a definition may name a scope-local alias, which the
   * global `type(...)` cannot resolve, so scope mode composes with ArkType's
   * tuple expressions — which stay in definition syntax — instead of methods.
   */
  function combine(op: '&' | '|', inScope: boolean) {
    // Inside a scope the tuple form is kept even for a `Type` expression (a valid element):
    // the scope resolves it lazily, so a thunk through `$` in either side is never called
    // while `$` is still being declared, as the global `type(...)` would (#102).
    return (acc: string, s: string) =>
      inScope ? `[${acc},"${op}",${s}]` : `type(${acc}).${op === '&' ? 'and' : 'or'}(${s})`
  }

  /**
   * A union of `schemas`. Inside a scope it is a tuple expression, `[a,"|",b]`, which takes two
   * members: a long union written as one more bracket per member (`[[[a,"|",b],"|",c],"|",d]`)
   * nests as deep as it is long, and TypeScript gives up on a deep one (TS2589 at 26 members of
   * a cyclic scope, #207). So the members are halved instead, and the brackets are only as deep
   * as the logarithm of their count. A union reads the same however its members are grouped.
   */
  function unionOfMembers(schemas: readonly string[], inScope: boolean): string {
    if (!inScope) return schemas.reduce(combine('|', false))
    const [first, ...rest] = schemas
    if (first === undefined) return ''
    if (rest.length === 0) return first
    const half = Math.ceil(schemas.length / 2)
    return `[${unionOfMembers(schemas.slice(0, half), true)},"|",${unionOfMembers(schemas.slice(half), true)}]`
  }

  /**
   * A union of ArkType expressions. Quoted members join into one string-DSL union, unless
   * it has more members than {@link arktypeUnionLimit} allows: then literals become
   * `type.enumerated(...)` and anything else is joined in groups, so no single string is
   * long enough to exceed TypeScript's instantiation depth.
   */
  function unionStr(schemas: string[], inScope = false) {
    if (!schemas.every(isQuoted)) return unionOfMembers(schemas, inScope)
    const members = schemas.flatMap((s) => dslUnionMembers(s.slice(1, -1)))
    const limit = arktypeUnionLimit(members)
    if (members.length <= limit) return `"${members.join(' | ')}"`
    if (isDslLiteralUnion(members)) return `type.enumerated(${members.join(',')})`
    // The members in consecutive groups of at most `limit`, each one definition.
    return unionOfMembers(
      Array.from(
        { length: Math.ceil(members.length / limit) },
        (_, i) => `"${members.slice(i * limit, (i + 1) * limit).join(' | ')}"`,
      ),
      inScope,
    )
  }

  /** A quoted definition that can be written into a longer string as it is, unparenthesized. */
  function isPlainOperand(source: string, withIntersection = false) {
    return isQuoted(source) && !dslNeedsGroup(source.slice(1, -1), withIntersection)
  }

  function intersectionStr(schemas: string[], inScope = false) {
    return schemas.every((s) => isPlainOperand(s))
      ? `"${schemas.map((s) => s.slice(1, -1)).join(' & ')}"`
      : schemas.reduce(combine('&', inScope))
  }

  /** An ArkType expression that carries methods: a quoted definition is wrapped in `type(...)`. */
  function asRuntime(source: string) {
    return isQuoted(source) ? `type(${source})` : source
  }

  /**
   * A tuple's rest as an array. A rest that is an expression rather than a quoted
   * definition — a long union written as `type.enumerated(...)` or an `.or` chain — becomes
   * an array value.
   */
  function restArray(rest: string) {
    if (isPlainOperand(rest, true)) return `"${rest.slice(1, -1)}[]"`
    return isArktypeDefinition(rest) ? `[${rest},"[]"]` : `${rest}.array()`
  }

  /** Whether an expression reads its input through a morph: ArkType cannot union two of them. */
  function isMorph(source: string) {
    return source.includes('.pipe(') || source.includes('"=>"')
  }

  /** The schema without its OpenAPI `description`, for a node whose own message describes it. */
  function withoutDescription(source: JSONSchema): JSONSchema {
    const { description: _description, ...rest } = source
    return rest
  }

  /**
   * A split whose object keywords carry `x-properties-message` or `x-error-message`, with the node's OpenAPI
   * `description` moved from around the split onto its combinator side (the `at` member):
   * ArkType reports the outermost description for every failure inside it, so around the
   * split it would replace the object's own message (#368). On the combinator it still
   * describes a value no branch takes.
   */
  function describedBesideMessage(split: JSONSchema, at: 0 | 1): JSONSchema {
    const { description, ...rest } = split
    const [first] = split.allOf ?? []
    const holder = at === 0 ? first : (first?.anyOf?.at(-1) ?? first)
    if (description === undefined || split.allOf === undefined) return split
    const message = holder?.['x-properties-message'] ?? holder?.['x-error-message']
    if (nonEmptyMessage(message) === undefined) return split
    return {
      ...rest,
      allOf: split.allOf.map((member, index) =>
        index === at ? { ...member, description } : member,
      ),
    }
  }

  /**
   * A union of wire members, each a morph over the text, tried in order: ArkType refuses
   * an unordered union of morphs with overlapping inputs, so the first branch that reads
   * the text wins, as `z.union()` reads it. A nullable union takes `null` ahead of the
   * members (the text `null` is read into it first), since `.or("null")` beside the morph
   * would be such an unordered union too.
   */
  function wireUnion(
    schemas: readonly string[],
    message: string | undefined,
    inScope: boolean,
    isNullFirst: boolean,
  ) {
    // Inside a scope a definition branch (a wire array, or a quoted alias such as `"A"`) is
    // reached through the scope when the value is read; the global `type(...)` cannot resolve
    // an alias in it. A quoted definition of ArkType keywords alone names no alias.
    const branches = schemas
      .map((s) =>
        // A branch runs at validation time, so a thunk through the scope is called there.
        isArktypeScopeThunk(s)
          ? `(${s})()`
          : inScope && isArktypeDefinition(s) && !isKeywordDefinition(s)
            ? `$.type(${s})`
            : asRuntime(s),
      )
      .join(',')
    const expected = JSON.stringify(message ?? 'one of the members')
    const nullFirst = isNullFirst ? 'if (data === null) return null; ' : ''
    const loop = (list: string) =>
      `${nullFirst}for (const branch of ${list}) { const out = branch(data); if (!(out instanceof type.errors)) return out } return ctx.error(${expected})`
    if (!branches.includes('$.type(')) {
      return `type("unknown").pipe((data, ctx) => { ${loop(`[${branches}]`)} })`
    }
    // `$` is still being declared where the union is written, so a branch reached through it
    // is built on the first read and kept, and the callback spells out its return type.
    return `(() => { let branches: readonly ((data: unknown) => unknown)[] | undefined; return type("unknown").pipe((data, ctx): unknown => { branches ??= [${branches}]; ${loop('branches')} }) })()`
  }

  /** `schema` without the `nullable` or `null` type that would add `null` beside it. */
  function withoutNullability(source: JSONSchema): JSONSchema {
    const { nullable: _nullable, type: types, ...rest } = source
    const [first, ...others] = (typeof types === 'string' ? [types] : (types ?? [])).filter(
      (type) => type !== 'null',
    )
    return first === undefined ? rest : { ...rest, type: [first, ...others] }
  }

  /** `morph` validated against `inner` after it, unless `inner` is the bare keyword the morph already reads. */
  function wireNumeric(morph: string, inner: string) {
    if (inner === '"number"' || inner === '"number.integer"') return morph
    // A definition (a scope tuple from `combine` included) is parsed by `.to`; `.pipe` would
    // run it as a morph.
    return isArktypeDefinition(inner) ? `${morph}.to(${inner})` : `${morph}.pipe(${inner})`
  }

  /** The boolean spellings of the wire, read into a boolean as `z.stringbool()` reads them. */
  const STRINGBOOL = `type(${regexSource(STRINGBOOL_PATTERN)}).pipe((data) => ${regexSource(STRINGBOOL_TRUTHY_PATTERN)}.test(data))`

  /** A keyword-only `allOf` member: the keywords apply when the value has their type. */
  function keywordConstraint(member: JSONSchema) {
    const narrows = constraintChecks(member, 'data').map(({ predicate, message }) =>
      message === undefined
        ? `.narrow((data) => ${predicate})`
        : `.narrow((data, ctx) => ${predicate} || ctx.mustBe(${JSON.stringify(message)}))`,
    )
    return `type("unknown")${narrows.join('')}`
  }

  /**
   * Keyword-only `allOf` members beside one that decodes text into a bigint, as a morph after
   * it: a narrow in the intersection reads the value as it was sent, so the digits `"3"` would
   * pass `minimum: 5` and come out as `3n` (#296). Here the checks read the decoded value.
   */
  function decodedConstraints(base: string, members: readonly JSONSchema[], inScope: boolean) {
    const checks = members.flatMap((member) => constraintChecks(member, 'data'))
    if (checks.length === 0) return base
    const steps = checks
      .map(
        ({ predicate, message }) =>
          `!${predicate} ? ctx.error(${JSON.stringify(message ?? 'valid according to an anonymous predicate')}) : `,
      )
      .join('')
    const morph = `(data, ctx) => ${steps}data`
    return inScope ? `[${base},"=>",${morph}]` : `${asRuntime(base)}.pipe(${morph})`
  }

  function formatConst(value: JSONValue, isBigint: boolean) {
    if (typeof value === 'string') return JSON.stringify(`'${value}'`)
    if (typeof value === 'number' && isBigint) return `"${bigintValueLiteral(value)}"`
    if (typeof value === 'number' || typeof value === 'boolean') {
      return `"${String(value)}"`
    }
    if (value !== null && typeof value === 'object') return arktypeDeepEqual([value])
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- JSON.stringify returns undefined for undefined, a function or a symbol; lib.d.ts types it as string
    return `"${JSON.stringify(value) ?? 'null'}"`
  }

  /** Whether an `allOf` member is a numeric primitive whose constraints can be merged into one definition. */
  function isNumericMember(member: JSONSchema) {
    return (
      (member.type === 'number' || member.type === 'integer') &&
      member.$ref === undefined &&
      !hasCombinator(member) &&
      member.enum === undefined &&
      member.const === undefined &&
      member.if === undefined &&
      !isInt64(member) &&
      member.format !== 'bigint'
    )
  }

  /** An ArkType regex index-signature key for `source`, its unescaped slashes escaped. */
  function indexKey(source: string) {
    return JSON.stringify(`[/${literalBody(source)}/]`)
  }

  /**
   * Whether ArkType's regex key reads `pattern` as written: it compiles the key with no
   * flags, so a pattern that needs `u` or a rewritten escape (`\x{...}`) is checked in a
   * narrow built with `regexConstructor` instead.
   */
  function isDslPattern(pattern: string) {
    const { source, flags } = regexParts(pattern)
    return flags === '' && source === pattern
  }

  /** An `allOf` member that holds every object to `check`, a predicate over `data` and `ctx`. */
  function objectNarrow(check: string) {
    return `type("object").narrow(${callbackReturn('(data, ctx)', check)})`
  }

  /** A schema that checks a value the node has read, a parameter's text included. */
  function readValue(schemaOfValue: JSONSchema, read: JSONSchema, base: string) {
    const [member, memberOptions] = onReadValue(onBase(schemaOfValue, read, base), options)
    return callbackType(arktype(member, rootName, isArktype, memberOptions), isArktype)
  }

  /**
   * `schemaOfValue` as a check on `base`, the source of `read`, meets its value. In a scope a
   * predicate on a definition (`[definition, ":", predicate]`) sees the value that was sent,
   * whose `int64` is no bigint yet; anywhere else it sees the value read.
   */
  function onBase(schemaOfValue: JSONSchema, read: JSONSchema, base: string) {
    return isArktype && isArktypeDefinition(base)
      ? schemaOfValue
      : onBigints(schemaOfValue, read, options?.definitions)
  }

  /** The value types other than an object, which a key check beside a union lets through. */
  const NON_OBJECT_TYPES = '"string | number | boolean | null | unknown[] | bigint"'

  /**
   * What an `anyOf` / `oneOf` union is intersected with: the object guard of a node typed
   * `object` (#320), and the key checks of `patternProperties` and `unevaluatedProperties`
   * beside it (#381). The key checks read objects only, so beside members that take other values
   * they are joined with those values.
   */
  function unionGuard(owner: JSONSchema, members: readonly JSONSchema[]) {
    const objectGuard = objectGuardMember(owner, members, isArktype, options, true)
    // A key's value is a value of a JSON object, never the wire's text, so it is read without
    // the wire's coercion: a coerced value is a morph, which ArkType cannot join in the union
    // with the other value types (#388 review).
    const { paramIn: _wire, ...keyOptions } = options ?? {}
    const keyMembers = objectKeysMembers(owner, keyOptions)
    const keys = keyMembers.length === 0 ? undefined : intersectionStr(keyMembers, isArktype)
    const keyGuard =
      keys === undefined || combinatorTakesObjectsOnly(owner, options?.definitions)
        ? keys
        : unionStr([keys, NON_OBJECT_TYPES], isArktype)
    const guards = [objectGuard, keyGuard].filter((guard) => guard !== undefined)
    return guards.length === 0 ? undefined : intersectionStr(guards, isArktype)
  }

  /**
   * The members an `allOf` gains from `patternProperties` and `unevaluatedProperties` beside
   * it: a regex index signature per pattern, holding the keys it matches to its schema, and
   * one matching every key no member evaluates (no listed name, no pattern matching anywhere
   * in it), holding it to `unevaluatedProperties`. An index signature names a scope alias
   * directly and applies the value's morphs, and a failure names the key.
   *
   * ArkType compiles a regex key with no flags, so a pattern that needs `u` (or a rewritten
   * escape) is a `type("object").narrow(...)` member instead, and so is the unevaluated member
   * when such a pattern is evaluated, or when a pattern refers back to a numbered group or names
   * one, which joining renumbers or repeats. It reaches a scope alias through `$.type`, checks a value with
   * `.allows` (no morphs, no defaults) and names the key it refuses (#259).
   */
  function objectKeysMembers(owner: JSONSchema, keyOptions: EmitOptions | undefined) {
    const patternMembers = Object.entries(owner.patternProperties ?? {}).map(
      ([pattern, propSchema]) => {
        const value = arktype(propSchema, rootName, isArktype, keyOptions)
        return isDslPattern(pattern)
          ? `{${indexKey(pattern)}:${value}}`
          : objectNarrow(
              withRegex(
                pattern,
                (re) =>
                  `globalThis.Object.entries(data).every(([key, value]) => !${re}.test(key) || ${callbackType(value, isArktype)}.allows(value) || ${rejectKey(`${callbackType(value, isArktype)}.description`)})`,
              ),
            )
      },
    )
    const unevaluated = owner.unevaluatedProperties
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (unevaluated !== false && (typeof unevaluated !== 'object' || unevaluated === null)) {
      return patternMembers
    }
    const evaluated = evaluatedProperties(owner, keyOptions?.definitions)
    if (evaluated === undefined) return patternMembers
    const value =
      unevaluated === false ? '"never"' : arktype(unevaluated, rootName, isArktype, keyOptions)
    // Joined into one key, each pattern's groups are renumbered and its group names repeat,
    // so a pattern that refers back to a group (a numbered backreference) or names one is
    // checked on its own.
    const isJoinable =
      evaluated.patterns.every(isDslPattern) &&
      (evaluated.patterns.length < 2 ||
        !evaluated.patterns.some(
          (pattern) => /(?<!\\)(?:\\\\)*\\[1-9]/u.test(pattern) || /\(\?<(?![=!])/u.test(pattern),
        ))
    if (!isJoinable) {
      const regexes = regexScope()
      const isEvaluated = isEvaluatedKeyExpression(evaluated, 'key', regexes)
      const rest =
        unevaluated === false
          ? rejectKey('"removed"')
          : `${callbackType(value, isArktype)}.allows(value) || ${rejectKey(`${callbackType(value, isArktype)}.description`)}`
      // A key that is refused outright is walked without its value: an unread `value` is
      // reported by a linter (`no-unused-vars`, #593).
      const walk =
        unevaluated === false
          ? 'globalThis.Object.keys(data).every((key) =>'
          : 'globalThis.Object.entries(data).every(([key, value]) =>'
      return [
        ...patternMembers,
        objectNarrow(
          regexes.wrap(`${walk} ${isEvaluated === undefined ? '' : `${isEvaluated} || `}${rest})`),
        ),
      ]
    }
    // `indexKey` escapes the slashes; everything else a name may hold is escaped here.
    const names = evaluated.names.map((name) => name.replaceAll(/[\\^$.*+?()[\]{}|]/gu, '\\$&'))
    const exclusions = [
      ...(names.length === 0 ? [] : [`(?!(?:${names.join('|')})$)`]),
      ...evaluated.patterns.map((pattern) => `(?![\\s\\S]*?(?:${pattern}))`),
    ]
    return [...patternMembers, `{${indexKey(`^${exclusions.join('')}`)}:${value}}`]
  }

  /**
   * Whether {@link node} emits `schema` as the union of its `oneOf` (else its `anyOf`), when
   * no `$ref` or split keyword takes the node first. Its members then decide whether `null`
   * is taken: a member that takes it does so in its own branch, and a sibling combinator's
   * `null` does not hold.
   */
  function isEmittedUnion() {
    if (schema.$ref !== undefined) return false
    if (additionalBesideCombinator(schema, options?.definitions) !== undefined) return false
    if (objectBesideCombinator(schema, options?.definitions) !== undefined) return false
    return (schema.oneOf ?? schema.anyOf ?? []).length > 0
  }

  /**
   * `base`, the type written for `source`, held to `predicates` as well.
   *
   * ArkType runs a narrow on each literal of a type (`null`, an `enum`) as it builds the type,
   * and an expression is built while `$` is still being declared. So a predicate that reaches
   * the scope goes in a tuple, which the scope builds when it is exported (#721). A transform
   * takes no such tuple: the literals one gives are narrowed in a thunk, and any other output
   * in a chain, as no predicate runs on it that early. The chain goes on in a thunk, since
   * TypeScript types a predicate in a tuple by what stands beside it: a thunk leads back to `$`.
   */
  function narrowedBy(base: string, predicates: readonly string[], source: JSONSchema) {
    const chain = predicates.map((predicate) => `.narrow(${predicate})`).join('')
    if (isArktypeScopeThunk(base)) return `${base}${chain}`
    const reachesScope = isArktype && chain.includes('$.type(')
    const givesLiterals = source.const !== undefined || source.enum !== undefined
    if (reachesScope && isMorph(base) && givesLiterals) return `() => $.type(${base})${chain}`
    return (isArktype && isArktypeDefinition(base)) || (reachesScope && !isMorph(base))
      ? predicates.reduce((held, predicate) => `[${held},":",${predicate}]`, base)
      : `${asRuntime(base)}${chain}`
  }

  /** A `.narrow(...)` argument over any value, reporting `message` when it has one. */
  function valueNarrow(predicate: string, message: string | undefined) {
    return message === undefined
      ? callbackReturn('(data: unknown)', predicate)
      : callbackReturn(
          '(data: unknown, ctx)',
          `${predicate} || ctx.mustBe(${JSON.stringify(message)})`,
        )
  }

  /**
   * In a scope a list or an object that reads a parameter's text is a tuple definition, and a
   * predicate on it (`[definition, ":", predicate]`) sees the text, or fails to load. So a
   * keyword that checks the value read stands in a definition of that value, which the read
   * value goes to (#724). `undefined` where the node needs none.
   */
  function checkedReadValue(current: JSONSchema) {
    if (!isArktype || !isStringWireLocation(options?.paramIn)) return undefined
    // The value read has its default already.
    const { default: _default, ...value } = current
    const { not, if: condition, then: _then, else: _else, dependentSchemas, ...rest } = value
    const { contains, minContains: _min, maxContains: _max, ...elements } = rest
    // An element `contains` matches is evaluated, so beside `unevaluatedItems` the two are read
    // together.
    const isContained = contains !== undefined && value.unevaluatedItems === undefined
    const open = isContained ? elements : rest
    if ([not, condition, dependentSchemas].every((held) => held === undefined) && !isContained) {
      return undefined
    }
    if (open.$ref !== undefined || (hasCombinator(open) && not === undefined)) return undefined
    const base = node(open)
    if (!isArktypeDefinition(base) || !/^[[{]/u.test(base)) return undefined
    const [member, memberOptions] = onReadValue(value, options)
    if (!transformsValues(open, options.definitions)) {
      return `[${base},"|>",${arktype(member, rootName, isArktype, memberOptions)}]`
    }
    // A member that transforms its value would do so again in that definition, so the value is
    // checked without its members and handed on as it was read.
    const checks: JSONSchema = Object.fromEntries(
      Object.entries(value).filter(
        ([key]) =>
          READ_VALUE_KEYWORDS.has(key) ||
          key.endsWith('-message') ||
          (isContained && /^(?:min|max)?contains$/iu.test(key)),
      ),
    )
    const [held] = onReadValue(onBigints(checks, open, options.definitions), options)
    const check = callbackType(arktype(held, rootName, isArktype, memberOptions), isArktype)
    // TypeScript infers `never` for a list of a definition that decodes a bigint.
    const items = itemsSchemaOf(open.items)
    const isBigintList =
      isSchemaObject(items) &&
      open.prefixItems === undefined &&
      bigintFormatOf(items, options.definitions, isBigintSchema) !== undefined
    const param = isBigintList ? 'data: bigint[]' : 'data'
    return `[${base},"=>",(${param}) => { const result: unknown = ${check}(data); return result instanceof type.errors ? result : data }]`
  }

  function node(current: JSONSchema): string {
    // ArkType has no codec, so the type that replaces a node is its `x-morph`: a complete type
    // there (`type("Date").pipe(...)`) replaces the node, whatever the node is, and a chain
    // fragment (`.pipe(...)`, which starts with a dot) is appended to the node, as before (#610).
    const replacement = readCodeExtension(current, 'x-morph', options)
    if (replacement !== undefined && !isChainFragment(replacement)) return replacement
    // The boolean schema `false` matches no value, wherever it sits (a property, a member).
    if (isFalseSchema(current)) {
      const message = current['x-not-message'] ?? current['x-error-message']
      return message === undefined
        ? '"never"'
        : `type("never").describe(${JSON.stringify(message)})`
    }
    const checkedValue = replacement === undefined ? checkedReadValue(current) : undefined
    if (checkedValue !== undefined) return checkedValue
    // A conditional on a node that is not an object is checked on the value the node read.
    const conditional = conditionalOutsideObject(current, options)
    if (conditional !== undefined) {
      const { rest, condition, consequent, alternative } = conditional
      const conditioned = node(rest)
      const ifS = readValue(condition, rest, conditioned)
      const predicates = [
        ...(consequent === undefined
          ? []
          : [
              valueNarrow(
                `!${ifS}.allows(data) || ${readValue(consequent, rest, conditioned)}.allows(data)`,
                nonEmptyMessage(conditional.thenMessage),
              ),
            ]),
        ...(alternative === undefined
          ? []
          : [
              valueNarrow(
                `${ifS}.allows(data) || ${readValue(alternative, rest, conditioned)}.allows(data)`,
                nonEmptyMessage(conditional.elseMessage),
              ),
            ]),
      ]
      return narrowedBy(conditioned, predicates, rest)
    }
    // `additionalProperties` beside a combinator holds the keys the node itself leaves.
    const split = additionalBesideCombinator(current, options?.definitions)
    if (split !== undefined) {
      return node(describedBesideMessage(split, 0))
    }
    // Object keywords beside a combinator hold the keys the node names.
    const objectSplit = objectBesideCombinator(current, options?.definitions)
    const split2 = objectSplit === undefined ? undefined : describedBesideMessage(objectSplit, 1)
    const checkOnly =
      split2 === undefined ? undefined : checkOnlySplit(split2, options?.definitions)
    if (split2 !== undefined && checkOnly === undefined) {
      return node(split2)
    }
    const codeExtOpts: ArktypeWrapOptions = {
      ...(options?.unsafeCodeExtensions === true && { unsafeCodeExtensions: true }),
      ...(isArktype && { scopeMode: true }),
    }
    const arktypeWrap = (
      arktypeStr: string,
      s: JSONSchema,
      extra?: { readonly nullSchema?: boolean },
    ) => _arktypeWrap(arktypeStr, s, { ...codeExtOpts, ...extra })
    // The combinator transforms values, so its output cannot merge with the object member's:
    // the member checks the input and the combinator alone parses it (#261).
    if (checkOnly !== undefined) {
      const member = callbackType(node(checkOnly.objectMember), isArktype)
      const combinator: string = node(checkOnly.combinator)
      // The member is read through `.allows()`, so the narrow reports its message (#368).
      const ownMember = checkOnly.objectMember.anyOf?.at(-1) ?? checkOnly.objectMember
      const memberMessage = nonEmptyMessage(ownMember['x-properties-message'])
      const check =
        memberMessage === undefined
          ? callbackReturn('(data)', `${member}.allows(data)`)
          : callbackReturn(
              '(data, ctx)',
              `${member}.allows(data) || ctx.mustBe(${JSON.stringify(memberMessage)})`,
            )
      return arktypeWrap(
        isArktype
          ? `[["unknown",":",${check}],"|>",${combinator}]`
          : `type("unknown").narrow(${check}).pipe(${isArktypeDefinition(combinator) ? `type(${combinator})` : combinator})`,
        checkOnly.outer,
      )
    }
    // Inside a scope a definition goes through the scope in a thunk, which has `.readonly()`;
    // a definition (a tuple, an object literal) has none (#285).
    // Applied before `arktypeWrap` adds `null`, as `.readonly()` exists on an object type and
    // not on a union with `null`; a scope thunk takes it as it is.
    const readonly = (v: string) =>
      !options?.readonly
        ? v
        : isArktypeScopeThunk(v)
          ? `${v}.readonly()`
          : isArktype && isArktypeDefinition(v)
            ? `() => $.type(${v}).readonly()`
            : `${isArktypeDefinition(v) ? `type(${v})` : v}.readonly()`
    // The `readonly` option has made the node readonly already, so `x-readonly` adds nothing.
    const withoutReadonly = (target: JSONSchema): JSONSchema => {
      if (!options?.readonly) return target
      const { 'x-readonly': _readonly, ...rest } = target
      return rest
    }
    // An object's `x-properties-message` or `x-error-message` describes it; an outer `description` would replace
    // it, so the message goes without it (#361).
    const objectWrapSchema = (target: JSONSchema): JSONSchema => {
      const rest = withoutReadonly(target)
      const message = target['x-properties-message'] ?? target['x-error-message']
      return nonEmptyMessage(message) === undefined ? rest : withoutDescription(rest)
    }
    const isStringWireParam = isStringWireLocation(options?.paramIn)
    const isWireCoerced = isStringWireParam && current['x-coerce'] !== false
    // A nullable wire array takes `null` as it is (the text `null` is read into it first), so
    // the nullability goes inside the pipe target: ArkType refuses a union of the morph with
    // `null`, whose inputs overlap.
    const wireArray = (v: string, isNullableArray: boolean) =>
      !isStringWireParam
        ? v
        : arktypePreprocess(
            [isNullableArray ? wireArrayOrNull('data') : wireArrayOnce('data')],
            isNullableArray ? _arktypeWrap(v, { nullable: true }, codeExtOpts) : v,
            'unknown',
            isArktype,
          )
    // What reads a literal's input into the literal's type: on the wire the text is coerced,
    // and a 64-bit integer is a bigint wherever it comes from.
    const literalInput = (values: readonly unknown[]) => {
      if (values.every((v) => typeof v === 'number')) {
        if (isInt64(current)) return bigintMorph(isWireCoerced)
        if (isWireCoerced) {
          return wireNumericKind(current, values) === 'integer'
            ? numberMorph('isSafeInteger', 'an integer')
            : numberMorph('isFinite', 'a number')
        }
      }
      if (isWireCoerced && values.every((v) => typeof v === 'boolean')) return STRINGBOOL
      const texts = isWireCoerced ? mixedWireTexts(values) : undefined
      if (texts !== undefined && texts.length > 0) {
        return `type("string").pipe((data) => ${mixedWireRead(texts, 'data', isInt64(current))})`
      }
      // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
      const read = !isWireCoerced && isInt64(current) ? mixedBigintRead(values, 'data') : undefined
      if (read !== undefined) return `type("unknown").pipe((data) => ${read})`
      return undefined
    }
    const describeWithMessage = (expr: string, msg: unknown) => {
      // An empty message is none (#347).
      if (typeof msg !== 'string' || msg === '') return expr
      const text = JSON.stringify(msg)
      if (isArktype && isArktypeDefinition(expr)) return `[${expr},"@",${text}]`
      return `${isQuoted(expr) ? `type(${expr})` : expr}.describe(${text})`
    }
    /** The union of `schemas`, wrapped for this node: a nullable wire union takes `null` itself. */
    // `guard` (a node typed `object` with untyped members, #320) joins the union before the
    // node's own description and extensions wrap it.
    // A `$ref` member is written as its alias, which does not show a morph its definition
    // reads the text through; unordered beside a member with overlapping input, ArkType refuses
    // the union as the scope is built. So such a member (`members`) counts as a morph too, unless
    // its definition takes the text as it is (#430).
    // On the string wire the keywords of a number and a string beside a union are checked on the
    // value it reads from the text, as the members of an `allOf` check it there (#845).
    const wireKeywords = isStringWireParam ? keywordsBesideUnion(current) : undefined
    const keywordCheck = (union: string) =>
      wireKeywords === undefined
        ? union
        : narrowedBy(
            union,
            constraintChecks(wireKeywords, 'data').map(({ predicate, message }) =>
              valueNarrow(predicate, message),
            ),
            current,
          )
    const unionOf = (
      schemas: string[],
      message: string | undefined,
      guard?: string,
      members: readonly JSONSchema[] = [],
    ) => {
      const hidesMorph = members.some(
        (member) => member.$ref !== undefined && !isWireTextNode(member, options?.definitions),
      )
      if (!isWireCoerced || !(schemas.some(isMorph) || hidesMorph)) {
        const union = unionStr(schemas, isArktype)
        const guarded = guard === undefined ? union : intersectionStr([union, guard], isArktype)
        return arktypeWrap(keywordCheck(describeWithMessage(guarded, message)), current)
      }
      // The node's own `null` (a nullable type, a `null` literal) is taken ahead of the
      // members; a member's `null` is taken by that member, with its own extensions.
      // The guard reads objects, which the wire's text never is, but holds a JSON object
      // parameter all the same (#388).
      const union = wireUnion(schemas, message, isArktype, isNullMatchedFirst(current))
      return arktypeWrap(
        keywordCheck(guard === undefined ? union : intersectionStr([union, guard], isArktype)),
        withoutNullability(current),
      )
    }

    if (current.$ref) {
      // Scope mode (isArktype) resolves refs through `scope({...})` as DSL keywords (`"User"`).
      // Standalone exports (`const X = type(...)`) have no scope, so a cross-schema ref must be a
      // value reference to the imported const (`User`). Self-refs stay quoted: a value ref to the
      // const being defined would hit a TDZ; recursion is only expressible in scope mode.
      const emitRef = (name: string) => (!isArktype && name !== rootName ? name : `"${name}"`)
      const ref = (s: JSONSchema) => {
        if (isRootRef(s.$ref)) return `"${rootName}"`
        if (typeof s.$ref === 'string' && isDeepLocalPointer(s.$ref)) return '"unknown"'
        if (options?.openapi && s.$ref) {
          const resolved = resolveOpenAPIRef(s.$ref)
          if (resolved) return emitRef(resolved)
        }
        const toName = schemaConstNamer(options?.openapi, options?.constNames)
        for (const prefix of DEFINITION_REF_PREFIXES) {
          if (s.$ref?.startsWith(prefix)) {
            return emitRef(toName(decodePointerToken(s.$ref.slice(prefix.length))))
          }
        }
        if (s.$ref?.startsWith('#')) {
          const refName = safeDecode(s.$ref.slice(1))
          return refName === '' ? `"${rootName}"` : emitRef(toName(refName))
        }
        return '"unknown"'
      }
      const items = itemsSchemaOf(current.items)
      if (current.type === 'array' && items?.$ref) {
        // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
        // `allOf` of the reference and the array, so the node keeps its default, its wrappers
        // and, on the string wire, the read of a parameter sent once (#432). A document
        // reaches a generator in that form already (#466); this is a node handed over as is.
        return arktype(sanitizeSchema(current), rootName, isArktype, options)
      }
      return arktypeWrap(ref(current), current)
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

    // A `not` beside a combinator narrows what the combinator takes, below (#723).
    const isNarrowed = isPlainObject(current.not)
    if (current.oneOf && !isNarrowed) {
      if (current.oneOf.length === 0) return arktypeWrap('"unknown"', current)
      // A referenced member is held to the discriminator values that select it, so members
      // that overlap (subtypes of one base) do not both match.
      const discriminated = discriminatedMembers(current, current.oneOf, options?.definitions)
      const schemas = current.oneOf.map((s, i) => {
        const member = arktype(s, rootName, isArktype, options)
        const values = discriminated?.members[i]?.values
        if (discriminated === undefined || values === undefined) return member
        const literal = values
          .map((value) => `'${value.replaceAll(/['\\]/gu, '\\$&')}'`)
          .join(' | ')
        return intersectionStr(
          [member, `{${JSON.stringify(discriminated.propertyName)}:${JSON.stringify(literal)}}`],
          isArktype,
        )
      })
      return unionOf(
        schemas,
        nonEmptyMessage(current['x-oneOf-message']) ?? nonEmptyMessage(current['x-error-message']),
        unionGuard(current, current.oneOf),
        current.oneOf,
      )
    }

    if (current.anyOf && !isNarrowed) {
      if (current.anyOf.length === 0) return arktypeWrap('"unknown"', current)
      const schemas = current.anyOf.map((s) => arktype(s, rootName, isArktype, options))
      const anyOfMessage =
        nonEmptyMessage(current['x-implication-message']) ??
        nonEmptyMessage(current['x-anyOf-message']) ??
        nonEmptyMessage(current['x-error-message'])
      return unionOf(schemas, anyOfMessage, unionGuard(current, current.anyOf), current.anyOf)
    }

    if (current.allOf && !isNarrowed) {
      if (current.allOf.length === 0) return arktypeWrap('"unknown"', current)
      const nullable = isNullable(current) || current.allOf.some(isNullTypeMember)
      const members = foldAllOfMembers(
        current.allOf.filter((s) => !isShapelessMember(s)),
        isWireCoerced,
        (member) => bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined,
        options?.definitions,
      )
      // ArkType refuses an intersection of two morphs, so numeric wire members share one
      // morph: `morph.to("number >= 1 & number <= 5")`. Keyword-only members are folded
      // into that member first, so `{ minimum: 5 }` is not a second morph.
      // A member with `x-coerce: false` reads the number there, not its text, so it is
      // emitted by its own branch, as the other targets emit it (#428).
      const readsValue = members.some((member) => member['x-coerce'] === false)
      if (isWireCoerced && !readsValue && members.length > 0 && members.every(isNumericMember)) {
        const definitions = members.map((s) => (s.type === 'integer' ? integer(s) : number(s)))
        const isInteger = members.some((s) => s.type === 'integer')
        const morph = isInteger
          ? numberMorph('isSafeInteger', 'an integer')
          : numberMorph('isFinite', 'a number')
        const merged = definitions.every((definition) => isPlainOperand(definition))
          ? (() => {
              const parts = definitions
                .map((definition) => definition.slice(1, -1))
                .filter((definition) => definition !== 'number' && definition !== 'number.integer')
              if (parts.length === 0) return isInteger ? '"number.integer"' : '"number"'
              return `"${parts.join(' & ')}"`
            })()
          : definitions.length === 1 && definitions[0] !== undefined
            ? definitions[0]
            : intersectionStr(definitions, isArktype)
        return arktypeWrap(wireNumeric(morph, merged), { ...current, nullable })
      }
      // Beside a member that decodes a bigint, the keyword-only members read what it decoded.
      const decoded = members.some(
        (member) =>
          !isKeywordOnlyMember(member) &&
          bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined,
      )
        ? members.filter(isKeywordOnlyMember)
        : []
      const schemas = members
        .filter((s) => !decoded.includes(s))
        .map((s) =>
          isKeywordOnlyMember(s) ? keywordConstraint(s) : arktype(s, rootName, isArktype, options),
        )
      if (schemas.length === 0) return arktypeWrap('"unknown"', { ...current, nullable })
      const guard = objectGuardMember(current, current.allOf, isArktype, options)
      const intersected = [
        ...schemas,
        ...objectKeysMembers(current, options),
        ...(guard === undefined ? [] : [guard]),
      ]
      const baseResult =
        intersected.length === 1 && intersected[0] !== undefined
          ? intersected[0]
          : intersectionStr(intersected, isArktype)
      return arktypeWrap(decodedConstraints(baseResult, decoded, isArktype), {
        ...current,
        nullable,
      })
    }

    if (current.not) {
      const { not: inner, ...withoutNot } = current
      // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
      if (typeof inner !== 'object' || inner === null) return arktypeWrap('"unknown"', current)
      const notMessage = current['x-not-message']
      // Beside a combinator the `not` holds for the value that was sent (#723): where a member
      // reads it into another one, an int64 into a bigint, say, it is checked ahead of them. On
      // the string wire the value read is checked, as the input is text (#724).
      const members = current.oneOf ?? current.anyOf ?? current.allOf
      const base = arktype(withoutNot, rootName, isArktype, options)
      const predicate = (() => {
        const bigint = isBigintFormat(withoutNot)
        const shared = notPredicate(inner, 'data', 'data: unknown', bigint)
        if (shared !== undefined) return shared
        if (soleKeyword(inner) === 'enum' && inner.enum?.every(isPrimitive) === true) {
          return `(data: unknown) => !${valueListLiteral(inner.enum, bigint)}.includes(data as never)`
        }
        const held = onBase(inner, withoutNot, base)
        // With no scope the root is a `type(...)` that nothing in it can name.
        if (held.$ref === '#' && !isArktype) return undefined
        // Anything else is refused when the inner schema, read whole, takes the value. An
        // inner schema read as any value (an unknown keyword, a `format` with no type) is
        // left out: refusing every value for a keyword it cannot check would be worse.
        const [read, readOptions] = onReadValue(held, options)
        const whole = arktype(read, rootName, isArktype, readOptions)
        // `.allows` reads the input of a transform alone, so the value that was sent is run
        // through a schema that holds one.
        if (members && whole !== '"unknown"' && transformsValues(inner, options?.definitions)) {
          return callbackReturn(
            '(data: unknown)',
            `${callbackType(whole, isArktype)}(data) instanceof type.errors`,
          )
        }
        return whole === '"unknown"'
          ? undefined
          : callbackReturn('(data: unknown)', `!${callbackType(whole, isArktype)}.allows(data)`)
      })()
      // The keywords beside `not` still hold, with or without a `type` among them (#653): the
      // predicate narrows what they take, not any value. Beside nothing that takes fewer values
      // than any, the node is the predicate alone.
      if (predicate && !isStringWireParam && transformsValues(members, options?.definitions)) {
        const checked = isArktype
          ? `["unknown",":",${predicate}]`
          : `type("unknown").narrow(${predicate})`
        const described = notMessage ? describeWithMessage(checked, notMessage) : checked
        return isArktype
          ? `[${described},"|>",${base}]`
          : `${described}.pipe(${isArktypeDefinition(base) ? `type(${base})` : base})`
      }
      if (withoutNot.type !== undefined || base !== arktypeWrap('"unknown"', withoutNot)) {
        if (!predicate) return base
        return describeWithMessage(narrowedBy(base, [predicate], withoutNot), notMessage)
      }
      if (!predicate) return arktypeWrap('"unknown"', current)
      // The `null` of a nullable node is one of the literals ArkType runs the predicate on.
      const narrowed = isNullable(current)
        ? narrowedBy('type("unknown")', [predicate], withoutNot)
        : `type("unknown").narrow(${predicate})`
      return arktypeWrap(describeWithMessage(narrowed, notMessage), current)
    }

    if (current.const !== undefined) {
      // v3.0: x-const-message attaches a `.describe(msg)` to the literal type.
      const constMessage =
        nonEmptyMessage(current['x-const-message']) ?? nonEmptyMessage(current['x-error-message'])
      // A quote or backslash in the value breaks the arktype string DSL literal; such consts
      // use the runtime unit form.
      if (typeof current.const === 'string' && QUOTE_OR_BACKSLASH_PATTERN.test(current.const)) {
        const unit = `type.unit(${JSON.stringify(current.const)})`
        return arktypeWrap(
          constMessage ? `${unit}.describe(${JSON.stringify(constMessage)})` : unit,
          current,
        )
      }
      const constExpr = formatConst(current.const, isInt64(current))
      const literal = constMessage
        ? `${asRuntime(constExpr)}.describe(${JSON.stringify(constMessage)})`
        : constExpr
      const input = literalInput([current.const])
      return arktypeWrap(input ? wireNumeric(input, literal) : literal, current)
    }
    if (current.enum) {
      const values = current.enum.filter((value) => value !== null)
      const input = values.length > 0 ? literalInput(values) : undefined
      if (input === undefined) return arktypeWrap(_enum(enumWithoutWrappedNull(current)), current)
      // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
      const hasNull = values.length < current.enum.length
      const piped = wireNumeric(input, _enum({ ...current, enum: values }))
      return arktypeWrap(piped, { ...current, nullable: hasNull || isNullable(current) })
    }
    if (current.properties) {
      return arktypeWrap(
        readonly(object(current, rootName, isArktype, options)),
        objectWrapSchema(current),
      )
    }

    const types = normalizeTypes(current.type)
    const primitive = (primitiveType: string) => {
      if (primitiveType === 'string') return string(current, isArktype)
      if (primitiveType === 'number') {
        const definition = number(current)
        return isWireCoerced
          ? wireNumeric(numberMorph('isFinite', 'a number'), definition)
          : definition
      }
      if (primitiveType === 'integer') {
        if (isInt64(current) || current.format === 'bigint') {
          return integer(current, { wire: isWireCoerced })
        }
        const definition = integer(current)
        return isWireCoerced
          ? wireNumeric(numberMorph('isSafeInteger', 'an integer'), definition)
          : definition
      }
      if (primitiveType !== 'boolean') return undefined
      return isWireCoerced ? STRINGBOOL : '"boolean"'
    }
    if (isPrimitiveUnion(types, isWireCoerced)) {
      const members = unionPrimitiveTypes(types, isWireCoerced)
        .map(primitive)
        .filter((m) => m !== undefined)
      return unionOf(members, undefined)
    }
    for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
      if (!types.includes(primitiveType)) continue
      const expression = primitive(primitiveType)
      if (expression !== undefined) return arktypeWrap(expression, current)
    }

    /**
     * JSON Schema 2020-12 §10.3.1.1: `prefixItems` checks the leading elements only as far as
     * the array goes, so every position is optional (`[def, "?"]`). The elements after it are
     * held to `restSchema`, and are open without it; `false` closes the tuple.
     */
    const prefixTuple = (
      prefixItems: readonly JSONSchema[],
      restSchema: JSONSchema | boolean | undefined,
    ) => {
      const { restMessage } = tupleShape(current)
      const positions = prefixItems.map((s) => `[${arktype(s, rootName, isArktype, options)},"?"]`)
      const rest = isSchemaObject(restSchema)
        ? [
            `"..."`,
            restArray(
              describeWithMessage(arktype(restSchema, rootName, isArktype, options), restMessage),
            ),
          ]
        : restSchema === false
          ? []
          : [`"..."`, `"unknown[]"`]
      const definition = `[${[...positions, ...rest].join(',')}]`
      // Inside a scope the tuple stays a definition, so the scope resolves an alias in it;
      // the global `type(...)` cannot.
      return describeWithMessage(
        isArktype ? definition : `type(${definition})`,
        current['x-prefixItems-message'],
      )
    }
    /** An array of `itemSchema`, or of `unknown` without one. */
    const arrayOf = (itemSchema: JSONSchema | undefined) => {
      const items = itemSchema ? arktype(itemSchema, rootName, isArktype, options) : '"unknown"'
      // An item that is an expression rather than a definition — a morph on the wire, a
      // narrowed object — makes the array one too, and its constraints chain onto it. Inside
      // a scope a definition that may name a scope alias stays a tuple expression, which the
      // scope resolves; the global `type(...)` cannot.
      return isPlainOperand(items, true)
        ? `"${items.slice(1, -1)}[]"`
        : isArktype && isArktypeDefinition(items)
          ? `[${items},"[]"]`
          : `type(${items}).array()`
    }

    if (types.includes('array')) {
      // A draft 2019-09 `items` list is the prefix, as `prefixItems` is in 2020-12, and
      // `additionalItems` holds the elements after it.
      const itemsList = isSchemaList(current.items) ? current.items : undefined
      const isAdditionalRest = itemsList !== undefined && current.additionalItems !== undefined
      // The element list: a `prefixItems` tuple, or an array of the `items` schema.
      const prefixItems = itemsList ?? current.prefixItems ?? []
      // `items` evaluates every element after the prefix (`true` leaves them open), so
      // `unevaluatedItems` holds them only without it (§11.2).
      const isItemsRest = typeof current.items === 'boolean' || isSchemaObject(current.items)
      const isUnevaluatedRest = !isItemsRest && !isAdditionalRest
      const restSchema = isItemsRest
        ? current.items
        : isAdditionalRest
          ? current.additionalItems
          : current.unevaluatedItems
      // `contains` evaluates the elements it matches too, so beside it an `unevaluatedItems`
      // schema or `false` holds the elements after the prefix to `contains` or to itself: a
      // union rest, unless one side transforms its input, which ArkType cannot union with an
      // overlapping type. Then the rest stays open and a narrow checks it.
      // In draft 2019-09 (an `items` list) `contains` evaluates nothing, so it leaves the rest
      // to `unevaluatedItems` alone.
      const containsRestMembers =
        isUnevaluatedRest &&
        itemsList === undefined &&
        current.contains !== undefined &&
        (restSchema === false || isSchemaObject(restSchema))
          ? [current.contains, ...(isSchemaObject(restSchema) ? [restSchema] : [])]
          : undefined
      // A member transforms its input as a morph, a `.to()` transform or a parsing keyword.
      const isContainsRestNarrowed =
        containsRestMembers?.some((s) => {
          const source = arktype(s, rootName, isArktype, options)
          return isMorph(source) || source.includes('.to(') || source.includes('.parse')
        }) === true
      const restOfTuple =
        containsRestMembers === undefined
          ? restSchema
          : isContainsRestNarrowed
            ? undefined
            : { anyOf: containsRestMembers }
      // Without a prefix the rest is every element: `false` allows only the empty array.
      const isPrefixTuple = prefixItems.length > 0 || restOfTuple === false
      const base = isPrefixTuple
        ? prefixTuple(prefixItems, restOfTuple)
        : arrayOf(isSchemaObject(restOfTuple) ? restOfTuple : itemsSchemaOf(current.items))
      const isClosedTuple = restSchema === false && containsRestMembers === undefined
      const { minItems, maxItems } = current
      const isFixedLength = hasFixedItemCount(current)
      // Per-keyword array messages via .narrow() with ctx.mustBe.
      // An empty message is none, before it shadows a fallback (#344).
      const lengthMessage = nonEmptyMessage(current['x-length-message'])
      const minItemsMessage = nonEmptyMessage(current['x-minItems-message']) ?? lengthMessage
      const maxItemsMessage = nonEmptyMessage(current['x-maxItems-message']) ?? lengthMessage
      const uniqueItemsMessage = nonEmptyMessage(current['x-uniqueItems-message'])
      const containsMessage = nonEmptyMessage(current['x-contains-message'])
      const minContainsMessage = nonEmptyMessage(current['x-minContains-message'])
      const maxContainsMessage = nonEmptyMessage(current['x-maxContains-message'])
      const fixedItemsMessage = minItemsMessage ?? maxItemsMessage
      // A bound with no message of its own reads `x-error-message`, as other bounds do (#347).
      const arrayError = nonEmptyMessage(current['x-error-message'])
      // `.some(Boolean)`, not `??`: an empty message is no message, and the branch it
      // guards would emit `ctx.mustBe('')`.
      const hasArrayMessage = [
        minItemsMessage,
        maxItemsMessage,
        uniqueItemsMessage,
        containsMessage,
        minContainsMessage,
        maxContainsMessage,
        // `x-error-message` alone reaches the bounds through a narrow too (#349 review).
        arrayError,
      ].some(Boolean)
      // ArkType refuses an unsatisfiable intersection when the module loads, so a closed tuple
      // shorter than `minItems` checks the length in a narrow, which rejects every value.
      const isLengthNarrowed =
        hasArrayMessage ||
        (isClosedTuple && typeof minItems === 'number' && minItems > prefixItems.length)
      // `and` / `narrow` on a definition that may name a scope-local alias must
      // stay in definition syntax; the global `type(...)` cannot resolve it.
      const andWith = (a: string, b: string) =>
        isArktype && isArktypeDefinition(a) ? `[${a},"&",${b}]` : `type(${a}).and(type(${b}))`
      const narrowWith = (a: string, narrowing: string) =>
        isArktype && isArktypeDefinition(a)
          ? `[${a},":",${narrowing}]`
          : `${isArktypeDefinition(a) ? `type(${a})` : a}.narrow(${narrowing})`

      const lengthExpr = isFixedLength
        ? isLengthNarrowed
          ? narrowWith(
              base,
              narrowOr(
                'data: unknown[]',
                `data.length === ${minItems}`,
                fixedItemsMessage ?? arrayError,
                `{ code: "exactLength", rule: ${minItems} }`,
              ),
            )
          : andWith(base, `"unknown[] == ${minItems}"`)
        : typeof minItems === 'number' && typeof maxItems === 'number'
          ? isLengthNarrowed
            ? narrowWith(
                narrowWith(
                  base,
                  narrowOr(
                    'data: unknown[]',
                    `data.length >= ${minItems}`,
                    minItemsMessage ?? arrayError,
                    `{ code: "minLength", rule: ${minItems} }`,
                  ),
                ),
                narrowOr(
                  'data: unknown[]',
                  `data.length <= ${maxItems}`,
                  maxItemsMessage ?? arrayError,
                  `{ code: "maxLength", rule: ${maxItems} }`,
                ),
              )
            : andWith(base, `"${minItems} <= unknown[] <= ${maxItems}"`)
          : typeof minItems === 'number'
            ? isLengthNarrowed
              ? narrowWith(
                  base,
                  narrowOr(
                    'data: unknown[]',
                    `data.length >= ${minItems}`,
                    minItemsMessage ?? arrayError,
                    `{ code: "minLength", rule: ${minItems} }`,
                  ),
                )
              : andWith(base, `"unknown[] >= ${minItems}"`)
            : typeof maxItems === 'number'
              ? isLengthNarrowed
                ? narrowWith(
                    base,
                    narrowOr(
                      'data: unknown[]',
                      `data.length <= ${maxItems}`,
                      maxItemsMessage ?? arrayError,
                      `{ code: "maxLength", rule: ${maxItems} }`,
                    ),
                  )
                : andWith(base, `"unknown[] <= ${maxItems}"`)
              : base
      const uniqueExpr =
        current.uniqueItems === true
          ? narrowWith(
              lengthExpr,
              narrowOr(
                'data: unknown[]',
                // Scalars through a `Set`, an object or an array by its content (#641). ArkType
                // keeps an undeclared key and fills no default, so the value read is the one sent.
                hasScalarItems(current, options?.definitions)
                  ? 'new globalThis.Set(data).size === data.length'
                  : uniqueElementsTest('data'),
                uniqueItemsMessage ?? arrayError,
              ),
            )
          : lengthExpr
      // `contains: false` is a schema too: no element meets it.
      const containsRt =
        current.contains === undefined
          ? undefined
          : readValue(current.contains, elementRead(current, options?.definitions), uniqueExpr)
      const unevalItemsMessage = nonEmptyMessage(current['x-unevaluatedItems-message'])
      const unevaluatedNarrows = (() => {
        if (!isContainsRestNarrowed || containsRt === undefined) return []
        const restRt = isSchemaObject(restSchema)
          ? ` || ${callbackType(arktype(restSchema, rootName, isArktype, options), isArktype)}.allows(item)`
          : ''
        return [
          narrowOr(
            'data: unknown[]',
            `data.slice(${prefixItems.length}).every((item) => ${containsRt}.allows(item)${restRt})`,
            unevalItemsMessage ?? arrayError,
            undefined,
            callbackReturn,
          ),
        ]
      })()
      const containsNarrows = (() => {
        if (containsRt === undefined) return []
        const minC = current.minContains
        const maxC = current.maxContains
        if (minC === undefined && maxC === undefined) {
          return [
            narrowOr(
              'data: unknown[]',
              `data.some((item) => ${containsRt}.allows(item))`,
              containsMessage ?? arrayError,
              undefined,
              callbackReturn,
            ),
          ]
        }
        const effectiveMin = minC ?? 1
        const minNarrow =
          effectiveMin > 0
            ? narrowOr(
                'data: unknown[]',
                `data.filter((item) => ${containsRt}.allows(item)).length >= ${effectiveMin}`,
                minContainsMessage ?? arrayError,
                undefined,
                callbackReturn,
              )
            : undefined
        const maxNarrow =
          maxC !== undefined
            ? narrowOr(
                'data: unknown[]',
                `data.filter((item) => ${containsRt}.allows(item)).length <= ${maxC}`,
                maxContainsMessage ?? arrayError,
                undefined,
                callbackReturn,
              )
            : undefined
        return [minNarrow, maxNarrow].filter((v): v is string => v !== undefined)
      })()
      // unevaluatedItems is read by the prefixItems tuple; with `items` alone,
      // JSON Schema 2020-12 §11.3 makes the keyword redundant.
      const arrayExpr = [...containsNarrows, ...unevaluatedNarrows].reduce(
        // Inside a scope a definition keeps its narrows in definition syntax, which the
        // scope resolves.
        (acc, narrow) =>
          isArktype && isArktypeDefinition(acc)
            ? `[${acc},":",${narrow}]`
            : `${asRuntime(acc)}.narrow(${narrow})`,
        uniqueExpr,
      )
      const isWireNullable = isStringWireParam && isNullable(current)
      // `x-error-message` covers a value that is not an array too (#350); the narrows and
      // the elements keep their own messages under a description.
      // A tuple's own `x-prefixItems-message` (on `base`) beats the `x-error-message` fallback,
      // which an outer description would hide it behind (#359 review).
      const prefixMessage = isPrefixTuple
        ? nonEmptyMessage(current['x-prefixItems-message'])
        : undefined
      const arrayMessage =
        nonEmptyMessage(current['x-items-message']) ??
        (prefixMessage === undefined ? arrayError : undefined)
      const wrapped = arktypeWrap(
        wireArray(describeWithMessage(arrayExpr, arrayMessage), isWireNullable),
        // An outer `description` would replace the message, so the message goes without it
        // (#359 review).
        (arrayMessage ?? prefixMessage) === undefined ? current : withoutDescription(current),
        // The pipe target has taken `null` already.
        { nullSchema: isWireNullable },
      )
      // A tuple closed by `unevaluatedItems: false` reports its own message. An empty message
      // is no message. Without one, the array's description above (`x-items-message` or the
      // `x-error-message` fallback) covers its length (#350).
      // It is set as the problem of a length the tuple refuses, not as a description, which
      // ArkType would also report for a value that is no array (#360): that value keeps the
      // message above, or ArkType's own.
      if (!(isClosedTuple && isUnevaluatedRest && unevalItemsMessage)) return wrapped
      const problem = `{problem:(ctx) => "must be " + (ctx.code === "maxLength" || ctx.code === "exactLength" ? ${JSON.stringify(unevalItemsMessage)} : ctx.expected) + (ctx.actual ? " (was " + ctx.actual + ")" : "")}`
      return isArktype && isArktypeDefinition(wrapped)
        ? `[${wrapped},"@",${problem}]`
        : `${asRuntime(wrapped)}.configure(${problem})`
    }

    if (types.includes('object')) {
      return arktypeWrap(
        readonly(object(current, rootName, isArktype, options)),
        objectWrapSchema(current),
      )
    }
    if (types.includes('date')) {
      if (isWireCoerced) return arktypeWrap('"string.date.parse"', current)
      // In a scope, an alias named `Date` takes over the keyword, so the instance check reads
      // the global constructor instead (#353).
      return arktypeWrap(isArktype ? '["instanceof",globalThis.Date]' : '"Date"', current)
    }
    if (types.length === 1 && types[0] === 'null') {
      return arktypeWrap('"null"', current, { nullSchema: true })
    }

    // An `allOf` member that is only `additionalProperties` still constrains every value.
    if (typeof current.additionalProperties === 'object') {
      return arktypeWrap(
        readonly(object(current, rootName, isArktype, options)),
        objectWrapSchema(current),
      )
    }
    // Keywords of one type, with no `type`, hold only when the value has that type (#170, #465).
    const untyped = untypedChecks(current)
    const check = untyped
      .map(
        (item) =>
          `(${untypedGuard(item.kind, 'data')} || ${callbackType(arktype(item.schema, rootName, isArktype, options), isArktype)}.allows(data))`,
      )
      .join(' && ')
    const message = nonEmptyMessage(current['x-error-message'])
    const typeNarrow =
      untyped.length === 0
        ? ''
        : `.narrow(${
            message === undefined
              ? callbackReturn('(data)', check)
              : callbackReturn('(data, ctx)', `${check} || ctx.mustBe(${JSON.stringify(message)})`)
          })`
    if (isUntypedObjectCheck(current)) {
      // The object is read through `.allows()`, so its `x-properties-message` is reported by
      // the narrow, ahead of the node's `description` (#369), and a keyword's own message by
      // a narrow of its own (#375).
      const narrows = untypedObjectChecks(
        current,
        nonEmptyMessage(current['x-properties-message']) ?? current['x-error-message'],
      ).map(({ schema: checked, message: ownMessage }) => {
        const objectSchema = callbackType(arktype(checked, rootName, isArktype, options), isArktype)
        const objectCheck = `typeof data !== 'object' || data === null || globalThis.Array.isArray(data) || ${objectSchema}.allows(data)`
        return `.narrow(${
          ownMessage === undefined
            ? callbackReturn('(data)', objectCheck)
            : callbackReturn(
                '(data, ctx)',
                `${objectCheck} || ctx.mustBe(${JSON.stringify(ownMessage)})`,
              )
        })`
      })
      return arktypeWrap(
        `type("unknown")${narrows.join('')}${typeNarrow}`,
        objectWrapSchema(current),
      )
    }

    if (untyped.length > 0) return arktypeWrap(`type("unknown")${typeNarrow}`, current)

    return arktypeWrap('"unknown"', current)
  }

  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const innerOptions = withoutParameterSerialization(options)
    const inner = arktype(schema, rootName, isArktype, innerOptions)
    // The text `null` is read before the serialization splits it (`'null'` → `['null']`).
    // A parameter read as JSON is typed as the value of its schema, outside a scope (#873).
    const isTyped = isJsonParameter(options) && !isArktype
    const isNullTextFirst =
      isStringWireLocation(innerOptions.paramIn) &&
      schema['x-coerce'] !== false &&
      isNullTextRead(schema)
    const readers = [
      ...(isNullTextFirst ? [wireNullText('data')] : []),
      ...parameterReaders(
        schema,
        options,
        'data',
        `(data,ctx)=>${jsonTextBody('data', 'return ctx.error("JSON text")')}`,
        isTyped ? {} : undefined,
      ),
    ]
    if (isTyped) {
      // A parameter read as JSON takes the value of its schema: the lead is cast to the input
      // of `inner`, which an arrow called on it names. An entry of a scope can't name the type
      // of another, so one keeps `unknown` (#873).
      const typed = isArktypeDefinition(inner) ? `type(${inner})` : inner
      return `((s)=>type("unknown").as<typeof s.inferIn>().pipe(${readers.join(',')}).to(s))(${typed})`
    }
    return arktypePreprocess(readers, inner, 'unknown', isArktype)
  }
  const expression = node(schema)
  const isWireCoerced = isStringWireLocation(options?.paramIn) && schema['x-coerce'] !== false
  if (!isWireCoerced || !isNullTextRead(schema)) return expression
  // A node's own `null` is taken in it already, and an emitted union's members take theirs.
  const nullFirst =
    isNullMatchedFirst(schema) || isEmittedUnion()
      ? expression
      : _arktypeWrap(expression, { nullable: true }, { ...(isArktype && { scopeMode: true }) })
  return arktypePreprocess([wireNullText('data')], nullFirst, 'unknown', isArktype)
}
