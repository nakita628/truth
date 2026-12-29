import {
  DEFAULT_ROOT_NAME,
  STRINGBOOL_PATTERN,
  STRINGBOOL_TRUTHY_PATTERN,
} from '../../../constants/index.js'
import {
  hasCombinator,
  hasFixedItemCount,
  isComposite,
  isDefaultOnlyMember,
  isFalseSchema,
  isNullable,
  isNullTypeMember,
  isPlainObject,
  isPrimitive,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
  isRecord,
  isInt64,
} from '../../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../../helper/bigint.js'
import {
  enumWithoutWrappedNull,
  constraintChecks,
  effectPreprocess,
  effectWrap as _effectWrap,
  foldAllOfMembers,
  onBigints,
  onReadValue,
  hasParameterSerialization,
  impliedWireType,
  isKeywordOnlyMember,
  keywordsBesideUnion,
  isNullTextRead,
  isPrimitiveUnion,
  itemsSchemaOf,
  isBigintFormat,
  conditionalOutsideObject,
  notPredicate,
  soleKeyword,
  splitMemberNots,
  valueListLiteral,
  isJsonParameter,
  jsonTextBody,
  parameterReaders,
  refTarget,
  regexSource,
  unionPrimitiveTypes,
  wireArrayOnce,
  wireNumericKind,
  mixedWireTexts,
  mixedWireRead,
  mixedBigintRead,
  withoutParameterSerialization,
  evaluatedProperties,
  isEvaluatedKeyExpression,
  discriminatedMembers,
  untypedObjectChecks,
  tupleShape,
  untypedChecks,
  untypedGuard,
  additionalBesideCombinator,
  objectBesideCombinator,
  checkOnlySplit,
  distributedUnion,
  isReadAsSent,
  effectDecodes,
  effectEncoded,
  effectTakes,
  combinatorWithObjectKeys,
  keepsUnevaluated,
  transformsValues,
  sanitizeSchema,
  unlessEvaluated,
  wireInputOf,
  readCodeExtension,
  typeBesideUnion,
  readsItemsAsSent,
  arrayElementOf,
  definitionOf,
  effectError,
  effectErrorPart,
  makeOwnKey,
  coerceDefault,
  deepEqualSchema,
  effectInt64Input,
  effectWireNumericInput,
  wholeValueMessage,
  withKeysOfNot,
  elementRead,
  withHeldObjectType,
} from '../../../helper/index.js'
import type { EffectWrapOptions, SchemaDefinitions } from '../../../helper/index.js'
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
 * Generate Effect Schema code from a JSON Schema.
 *
 * The `options.readonly` flag is accepted for API symmetry with the other
 * generators but is a no-op for Effect Schema: fields produced by
 * `Schema.Struct({...})` are already `readonly` at the TypeScript type level,
 * and `Schema.Array(...)` returns `ReadonlyArray<T>` by default. Effect Schema
 * has no separate runtime "readonly" wrapper.
 */
export function effect(
  schema: JSONSchema,
  rootName: string = DEFAULT_ROOT_NAME,
  isEffect = false,
  options?: EmitOptions,
): string {
  /**
   * The boolean spellings of the wire, read into a boolean as `z.stringbool()` reads them:
   * `true` / `1` / `yes` / `on` / `y` / `enabled` and their opposites, in any case. v3
   * shipped a `Schema.BooleanFromString` for `true` / `false`; v4 has no such schema, so
   * the transformation is spelled out.
   */
  const STRINGBOOL =
    `Schema.String.check(Schema.isPattern(${regexSource(STRINGBOOL_PATTERN)})).pipe(Schema.decodeTo(Schema.Boolean,` +
    `SchemaTransformation.transform({decode:(input)=>${regexSource(STRINGBOOL_TRUTHY_PATTERN)}.test(input),` +
    `encode:(output)=>output?"true":"false"})))`

  /** The rest an open object (`additionalProperties: true`) is emitted with. */
  const OPEN_REST = ',[Schema.Record(Schema.String,Schema.Unknown)])'
  const OPEN_PREFIX = 'Schema.StructWithRest('

  /** The index of the parenthesis that closes the one open at `start`, quoted text skipped. */
  function closingParen(code: string, start: number) {
    let depth = 0
    let quote = ''
    for (let i = start; i < code.length; i += 1) {
      const char = code[i]
      if (quote !== '') {
        if (char === '\\') i += 1
        else if (char === quote) quote = ''
      } else if (char === '"' || char === "'" || char === '`') quote = char
      else if (char === '(') depth += 1
      else if (char === ')') {
        depth -= 1
        if (depth === 0) return i
      }
    }
    return -1
  }

  const STRUCT_PREFIX = 'Schema.Struct('
  const CHECK_PREFIX = '.check('

  /**
   * The parts of a member an `allOf` merges by its fields: the `Schema.Struct({...})` (the one
   * inside `Schema.StructWithRest(struct, [record])` for an open object), whether it is open,
   * and the filters of the `.check(...)` calls right after it, which hold on the merged value
   * as they held on the member (#384). Any other wrap after it (`.annotate(...)`, a brand) is
   * left behind, as merging `.fields` leaves it. `undefined` for anything else.
   */
  function structMember(code: string) {
    const isOpen = code.startsWith(OPEN_PREFIX)
    if (!isOpen && !code.startsWith(`${STRUCT_PREFIX}{`)) return undefined
    const end = closingParen(code, (isOpen ? OPEN_PREFIX : STRUCT_PREFIX).length - 1)
    if (end === -1) return undefined
    const call = code.slice(0, end + 1)
    if (isOpen && !call.endsWith(OPEN_REST)) return undefined
    const struct = isOpen ? call.slice(OPEN_PREFIX.length, -OPEN_REST.length) : call
    if (!struct.startsWith(`${STRUCT_PREFIX}{`)) return undefined
    return { struct, isOpen, checks: leadingChecks(code.slice(end + 1)) }
  }

  /** The arguments of each `.check(...)` call `chain` starts with, in order. */
  function leadingChecks(chain: string): readonly string[] {
    if (!chain.startsWith(CHECK_PREFIX)) return []
    const end = closingParen(chain, CHECK_PREFIX.length - 1)
    if (end === -1) return []
    return [chain.slice(CHECK_PREFIX.length, end), ...leadingChecks(chain.slice(end + 1))]
  }

  /**
   * Whether `source` is `Schema.Unknown`, bare or with checks alone, so that its type is
   * `unknown`. A `.pipe(...)` anywhere in it may give another type, and is read as one that does.
   */
  function isCheckedUnknown(source: string) {
    if (source === 'Schema.Unknown') return true
    return source.startsWith('Schema.Unknown.check(') && !source.includes('.pipe(')
  }

  /**
   * The Effect Schema v4 spelling of an `allOf` intersection.
   *
   * v4 has no general `Schema.extend`. Structs intersect by spreading `.fields`,
   * which is the documented replacement and keeps the full combined type. For
   * anything else — a refined string, a union, a record — the first member
   * becomes the base and each remaining member is enforced as a filter, which
   * validates correctly but types the result as the base member alone.
   */
  function intersect(
    schemas: readonly string[],
    shadowChecks: readonly string[] = [],
    shadowFields?: string,
    sources: readonly JSONSchema[] = [],
    readsDeclaration = false,
  ) {
    const [first, ...rest] = schemas
    if (first === undefined) return 'Schema.Unknown'
    // Structs merge their fields; when one member is open, the merged struct stays open.
    const structs = schemas.flatMap((s) => structMember(s) ?? [])
    if (structs.length === schemas.length) {
      // A key more than one member declares with a conversion is one field that holds every
      // declaration, after the fields it replaces (#385).
      const spreads = [...structs.map((s) => s.struct), ...(shadowFields ? [shadowFields] : [])]
      const merged = `Schema.Struct({${spreads.map((s) => `...${s}.fields`).join(',')}})`
      const open = structs.some((s) => s.isOpen) ? `${OPEN_PREFIX}${merged}${OPEN_REST}` : merged
      // A merge keeps the fields alone, so each member's own checks are carried onto the
      // merged value (#384), which a merge this one is a member of carries up in turn. It
      // also keeps one field per key, the last member's, so a key a later member shadows is
      // still checked on the merged value against the earlier member's schema (#378).
      const checks = [
        ...structs.flatMap((s) => s.checks),
        ...shadowChecks.map((test) => `Schema.makeFilter((input)=>${test})`),
      ]
      return checks.length === 0 ? open : `${open}.check(${checks.join(',')})`
    }
    // A `Schema.suspend` takes no check, and a check on a declaration of the document, a
    // decoded struct, say, no longer sees the keys it strips: the input is decoded through
    // every member and the decoded objects are merged, so each member's defaults and
    // conversions apply. The declared schema says the value has every member's type.
    if (readsDeclaration || schemas.some((s) => s.startsWith('Schema.suspend('))) {
      const members = schemas.map((s, i) => `const M${i}=${s}`).join(';')
      // A member that is `Schema.Unknown` with checks has the type `unknown`, which adds
      // nothing to the intersection and is reported there by a linter
      // (`typescript/no-redundant-type-constituents`, #593).
      const typed = schemas
        .map((source, i) => (isCheckedUnknown(source) ? undefined : `typeof M${i}.Type`))
        .filter((member) => member !== undefined)
      const type = typed.length === 0 ? 'unknown' : typed.join('&')
      const test = schemas.map((_, i) => `Schema.is(M${i})(input)`).join('&&')
      const decoded = schemas.map((_, i) => `Schema.decodeUnknownEffect(M${i})(input)`).join(',')
      // Each member's own enumerable keys (symbols too, as `Object.assign` copies) are defined, not
      // assigned, so an own `__proto__` key is kept (#353).
      const merge = `(values)=>{const merged=values.every((value)=>typeof value==='object'&&value!==null&&!globalThis.Array.isArray(value))?values.reduce((out,value:unknown)=>{const source=value as{readonly [key:PropertyKey]:unknown};for(const k of globalThis.Reflect.ownKeys(source))if(globalThis.Object.prototype.propertyIsEnumerable.call(source,k))globalThis.Object.defineProperty(out,k,{value:source[k],enumerable:true,writable:true,configurable:true});return out},{}):values[0];return isAll(merged)?Effect.succeed(merged):Effect.fail(new SchemaIssue.InvalidValue(undefined,merged))}`
      const decode = `SchemaGetter.transformEffect((input)=>Effect.all([${decoded}]).pipe(Effect.mapError((error)=>error.issue),Effect.flatMap(${merge})))`
      return `(()=>{${members};const isAll=(input:unknown):input is ${type}=>${test};return Schema.Unknown.pipe(Schema.decodeTo(Schema.declare(isAll),{decode:${decode},encode:SchemaGetter.passthrough({strict:false})}))})()`
    }
    // A member checked on the first one's value reports its own message there: the check only
    // says whether the member takes the value, so a message inside it would go unseen. A
    // conditional is checks alone, each with the message of its branch, so they are made there.
    const checks = rest.flatMap((s, i) => {
      const member = sources[i + 1] ?? {}
      const own =
        member.if === undefined
          ? []
          : (conditionalOf(member)?.checks ?? untypedObjectFilters(member))
      if (s === `Schema.Unknown.check(${own.join(',')})`) return own
      return [
        `Schema.makeFilter((input)=>${effectTakes(member, s, 'input', options)}${effectErrorPart(memberMessage(member))})`,
      ]
    })
    return `${first}.check(${checks.join(',')})`
  }

  /**
   * The message an `allOf` member reports as a whole: a union's is its keyword's, as it
   * reports on its own, and any other member's is its `x-error-message`.
   */
  function memberMessage(member: JSONSchema) {
    if (member.oneOf !== undefined) return member['x-oneOf-message'] ?? member['x-error-message']
    if (member.anyOf !== undefined) {
      return (
        member['x-implication-message'] ?? member['x-anyOf-message'] ?? member['x-error-message']
      )
    }
    return member['x-error-message']
  }

  /** The properties a struct built from a schema declares, with the names it requires. */
  type DeclaredProperties = {
    readonly properties: { readonly [name: string]: JSONSchema }
    readonly required: readonly string[]
  }

  /**
   * The properties a struct built from `source` declares: its own and those of its `allOf`
   * members, a `$ref` read as the definition it names, once per walk. A name declared more than
   * once holds every schema it is declared with.
   */
  function declaredProperties(
    source: JSONSchema,
    definitions: SchemaDefinitions | undefined,
    reading: ReadonlySet<string> = new Set(),
  ): DeclaredProperties {
    const target =
      source.$ref === undefined || reading.has(source.$ref)
        ? undefined
        : definitionOf(source.$ref, definitions)
    const next = source.$ref === undefined ? reading : new Set([...reading, source.$ref])
    const parts = [
      { properties: source.properties ?? {}, required: source.required ?? [] },
      ...(source.allOf ?? []).map((member) => declaredProperties(member, definitions, next)),
      ...(target === undefined ? [] : [declaredProperties(target, definitions, next)]),
    ]
    // Every schema a name is declared with holds, so they are read as one `allOf`.
    const schemas = new Map<string, JSONSchema[]>()
    for (const [name, value] of parts.flatMap((part) => Object.entries(part.properties))) {
      schemas.set(name, [...(schemas.get(name) ?? []), value])
    }
    return {
      properties: Object.fromEntries(
        [...schemas].map(([name, all]): [string, JSONSchema] => {
          const held = all.filter((value) => !isEmptySchema(value))
          const [only] = held
          return [name, held.length > 1 ? { allOf: held } : (only ?? {})]
        }),
      ),
      required: parts.flatMap((part) => part.required),
    }
  }

  /** Whether `value` holds nothing: `{}`. */
  function isEmptySchema(value: unknown) {
    return isRecord(value) && Object.keys(value).length === 0
  }

  /**
   * The keys more than one `allOf` member declares where a declaration transforms the value (or
   * every such key, `isWire`, where each field reads text), as one object schema whose property
   * holds every declaration: the merged value holds one decoded field, which no check on it can
   * hold to the other members' schemas, so the field itself is all of them (#385). A key is
   * required when a member requires it. `undefined` with no such key.
   */
  function transformedShadows(
    members: readonly JSONSchema[],
    definitions: SchemaDefinitions | undefined,
    isWire: boolean,
  ): JSONSchema | undefined {
    const declared = members.map((member) => declaredProperties(member, definitions))
    const names = [...new Set(declared.flatMap(({ properties }) => Object.keys(properties)))]
    const entries = names.flatMap((name): readonly (readonly [string, JSONSchema])[] => {
      const all = declared.flatMap(({ properties }) =>
        Object.hasOwn(properties, name) ? [properties[name] ?? {}] : [],
      )
      const held = all.filter((candidate) => !isEmptySchema(candidate))
      const [only] = held
      if (all.length < 2 || only === undefined) return []
      if (!isWire && !held.some((candidate) => transformsValues(candidate, definitions))) return []
      return [[name, held.length > 1 ? { allOf: held } : only]]
    })
    if (entries.length === 0) return undefined
    const required = new Set(declared.flatMap((each) => each.required))
    return {
      type: 'object',
      properties: Object.fromEntries(entries),
      required: entries.map(([name]) => name).filter((name) => required.has(name)),
    }
  }

  /**
   * For each `allOf` member, the object schema of the keys a later member declares too, whose
   * field a struct merge replaces with the later one's (#378): the member's schemas for those
   * keys, and the ones it requires. A key either side transforms is left out, as the merged
   * value holds the later member's decoded field; so is one the member neither constrains nor
   * requires. `undefined` for a member with no such key.
   */
  function shadowedKeys(members: readonly JSONSchema[], definitions?: SchemaDefinitions) {
    const declared = members.map((member) => declaredProperties(member, definitions))
    return declared.map(({ properties, required }, i): JSONSchema | undefined => {
      const later = declared.slice(i + 1)
      const keys = Object.keys(properties).filter((name) => {
        const own = properties[name]
        const shadows = later.flatMap((next) =>
          Object.hasOwn(next.properties, name) ? [next.properties[name]] : [],
        )
        if (shadows.length === 0) return false
        if (isEmptySchema(own) && !required.includes(name)) return false
        return ![own, ...shadows].some((candidate) => transformsValues(candidate, definitions))
      })
      if (keys.length === 0) return undefined
      const ownRequired = required.filter((name) => keys.includes(name))
      return {
        type: 'object',
        properties: Object.fromEntries(keys.map((name) => [name, properties[name] ?? {}])),
        required: ownRequired,
        additionalProperties: true,
      }
    })
  }

  /**
   * An `allOf`, `anyOf` or `oneOf` with `patternProperties` or `unevaluatedProperties` beside
   * it (#381): the members'
   * structs strip what they do not declare, so the keys are checked on the input before it is
   * decoded — a key a pattern matches against that pattern's schema, a key no member
   * evaluates against `unevaluatedProperties`. `inner` as given when there is nothing to check.
   */
  function objectKeysCheck(inner: string, owner: JSONSchema) {
    const filters = objectKeysFilters(owner)
    if (filters.length === 0) return inner
    return `Schema.Unknown.check(${filters.join(',')}).pipe(Schema.decodeTo(${inner}))`
  }

  /**
   * A filter that runs `body` for each key `k` of an object input, and for its value `v` when
   * `readsValue`: the keys alone are read where no value is held to a schema.
   */
  function keysFilter(declare: string, body: string, readsValue: boolean) {
    return `Schema.makeFilter((input)=>{if(typeof input!=='object'||input===null||globalThis.Array.isArray(input))return true;${declare}for(const ${readsValue ? '[k,v] of globalThis.Object.entries(input)' : 'k of globalThis.Object.keys(input)'}){${body}}return true})`
  }

  /**
   * The filters of {@link objectKeysCheck}. A refused key is reported at its path: with the
   * keyword's message (its own, else the node's `x-error-message`), else with the issue of the
   * schema its value was held to (#333).
   */
  function objectKeysFilters(owner: JSONSchema) {
    const patterns = Object.entries(owner.patternProperties ?? {})
    const unevaluated = owner.unevaluatedProperties
    const unevaluatedSchema = typeof unevaluated === 'object' ? unevaluated : undefined
    const evaluated =
      unevaluated === false || unevaluatedSchema !== undefined
        ? evaluatedProperties(owner, options?.definitions)
        : undefined
    // The value `v` of the key `k` is held to the schema's encoded side, the side it is read from.
    const held = (s: JSONSchema, message: string | undefined) =>
      `const result=Schema.decodeUnknownResult(${effectEncoded(s, effect(s, rootName, isEffect, options), options)})(v);if(result._tag==='Failure')return {path:[k],issue:${message === undefined ? 'result.failure.issue' : JSON.stringify(message)}}`
    const patternMessage = owner['x-patternProperties-message'] ?? owner['x-error-message']
    const message = owner['x-unevaluatedProperties-message'] ?? owner['x-error-message']
    return [
      ...patterns.map(([pattern, propSchema]) => {
        const regexes = regexScope()
        const body = `if(${regexes.name(pattern)}.test(k)){${held(propSchema, patternMessage)}}`
        return keysFilter(regexes.declare(), body, true)
      }),
      ...(evaluated === undefined
        ? []
        : [
            (() => {
              const regexes = regexScope()
              const body = unlessEvaluated(
                isEvaluatedKeyExpression(evaluated, 'k', regexes),
                unevaluatedSchema === undefined
                  ? // With no message of the schema's, the issue Effect's own struct reports for a
                    // key it does not know.
                    `return {path:[k],issue:${message === undefined ? 'new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)' : JSON.stringify(message)}}`
                  : held(unevaluatedSchema, message),
              )
              return keysFilter(
                regexes.declare(),
                body,
                unevaluatedSchema !== undefined || message === undefined,
              )
            })(),
          ]),
    ]
  }

  /**
   * The `not` predicate of an inner schema beside the keywords of `beside`, as the source of an
   * `(input) => ...` arrow, or `undefined` when the inner schema has none this generator can
   * express.
   */
  function effectNotPredicate(inner: JSONSchema, beside: JSONSchema, isJoined = false) {
    const bigint = isBigintFormat(beside)
    // What a combinator reads (`isJoined`) has the types of its members, and TypeScript refuses
    // to compare it with a value none of them has, so `input` is read as `unknown` there.
    const parameter = isJoined ? 'input: unknown' : 'input'
    const shared = notPredicate(inner, 'input', parameter, bigint)
    if (shared !== undefined) return shared
    if (soleKeyword(inner) === 'enum' && inner.enum?.every(isPrimitive) === true) {
      // `Array<string>.includes(unknown)` is a type error (the predicate's `input`
      // is `unknown`); compare via `.some(===)` which accepts any operand.
      return `(${parameter}) => !${valueListLiteral(inner.enum, bigint)}.some((item) => item === input)`
    }
    // Anything else is refused when the inner schema, read whole, takes the value. An
    // inner schema read as any value (an unknown keyword, a `format` with no type) is
    // left out: refusing every value for a keyword it cannot check would be worse.
    const [read, readOptions] = onReadValue(onBigints(inner, beside, options?.definitions), options)
    const whole = effect(read, rootName, isEffect, readOptions)
    if (whole === 'Schema.Unknown') return undefined
    // Beside a combinator `input` is the value that was sent, which a schema that transforms
    // takes by decoding it.
    return hasCombinator(beside) && transformsValues(inner, options?.definitions)
      ? `(input) => !${effectDecodes(whole, 'input')}`
      : `(input) => !${effectTakes(read, whole, 'input', readOptions)}`
  }

  /** The source that asks whether `member` takes the value `input`. */
  function takes(schemaOfValue: JSONSchema, input: string, read: JSONSchema = {}) {
    const member = onBigints(schemaOfValue, read, options?.definitions)
    return effectTakes(member, effect(member, rootName, isEffect, options), input, options)
  }

  /**
   * The conditional of a node that may hold a value that is not an object: the node without it,
   * and a check on the value the node read for each branch, with the message of the branch.
   */
  function conditionalOf(source: JSONSchema) {
    const conditional = conditionalOutsideObject(source, options)
    if (conditional === undefined) return undefined
    const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
    const isMet = takes(condition, 'input', rest)
    const checks = [
      ...(consequent === undefined
        ? []
        : [
            `Schema.makeFilter((input)=>!${isMet}||${takes(consequent, 'input', rest)}${effectErrorPart(thenMessage)})`,
          ]),
      ...(alternative === undefined
        ? []
        : [
            `Schema.makeFilter((input)=>${isMet}||${takes(alternative, 'input', rest)}${effectErrorPart(elseMessage)})`,
          ]),
    ]
    return { rest, checks }
  }

  /** The checks of keywords that read an object's keys, which hold when the value is one. */
  function untypedObjectFilters(source: JSONSchema) {
    return untypedObjectChecks(source).map(
      (check) =>
        `Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||${takes(check.schema, 'input')}${effectErrorPart(check.message)})`,
    )
  }

  /** The filters of a keyword-only member: the keywords apply when the value has their type. */
  function keywordFilters(member: JSONSchema) {
    return constraintChecks(member, 'input').map(
      ({ predicate, message }) =>
        `Schema.makeFilter((input) => ${predicate}${effectErrorPart(message)})`,
    )
  }

  function node(current: JSONSchema): string {
    // `x-codec` is a complete expression of the library that replaces the node, whatever the
    // node is (#610). Read only with `unsafeCodeExtensions`.
    const codec = readCodeExtension(current, 'x-codec', options)
    if (codec !== undefined) return codec
    // The boolean schema `false` matches no value, wherever it sits (a property, a member).
    if (isFalseSchema(current)) {
      const message = current['x-not-message'] ?? current['x-error-message']
      return message === undefined
        ? 'Schema.Never'
        : `Schema.Never.annotate(${effectError(message)})`
    }
    // A conditional on a node that is not an object is checked on the value the node read.
    const conditional = conditionalOf(current)
    if (conditional !== undefined) {
      return `${node(conditional.rest)}.check(${conditional.checks.join(',')})`
    }
    const isStringWireParam = isStringWireLocation(options?.paramIn)
    const isWireCoerced = isStringWireParam && current['x-coerce'] !== false
    const codeExtOpts: EffectWrapOptions =
      options?.unsafeCodeExtensions === true ? { unsafeCodeExtensions: true } : {}
    // On the wire every node's encoded side is text, so its default lands on the decoded
    // side, and the text `null` is read ahead of a node that takes `null` but no string.
    // A `$ref`, a combinator and an array read through what they hold (the definition, the
    // members, the items), so their default lands on the decoded side whenever those read
    // text, whatever `x-coerce` the node itself carries: `withDecodingDefault` would decode
    // the value through a reader of text (#427).
    const wireOptions = (s: JSONSchema) => {
      if (!isStringWireParam) return {}
      const isCoerced = s['x-coerce'] !== false
      const value =
        s.default === undefined ? undefined : coerceDefault(s, s.default, options.definitions).value
      const input = wireInputOf([s], options.definitions, value)
      const isDecodedDefault = input === 'text' || (input === 'any' && isCoerced)
      return {
        ...(isDecodedDefault && { stringWire: true }),
        ...(isCoerced && isNullTextRead(s) && { nullText: true }),
      }
    }
    const effectWrap = (
      effectStr: string,
      s: JSONSchema,
      extra?: { readonly nullSchema?: boolean },
    ) =>
      _effectWrap(effectStr, s, {
        ...extra,
        ...codeExtOpts,
        ...wireOptions(s),
        ...(options?.definitions !== undefined && { definitions: options.definitions }),
      })
    // `additionalProperties` beside a combinator holds the keys the node itself leaves. Its
    // key member reads the input before the node's structs decode it and drop an undeclared
    // key, so it is checked there, ahead of the node (#177).
    const additionalSplit = additionalBesideCombinator(current, options?.definitions, 'input')
    if (additionalSplit !== undefined) {
      const { allOf: [rest, keys] = [], ...outer } = additionalSplit
      if (rest === undefined || keys === undefined) {
        return node(additionalSplit)
      }
      // The key member's filters run on the input and report a refused key at its path, with
      // `x-additionalProperties-message`, else the node's `x-error-message` (#309, #333).
      const filters = objectKeysFilters(keys)
      const decoded = node(rest)
      return effectWrap(
        filters.length === 0
          ? decoded
          : `Schema.Unknown.check(${filters.join(',')}).pipe(Schema.decodeTo(${decoded}))`,
        outer,
      )
    }
    // Object keywords beside a combinator hold the keys the node names. The object member is
    // checked on the input, before the combinator decodes it and drops a key it does not
    // declare; the combinator then decodes the value, its defaults and transforms included.
    const split = objectBesideCombinator(
      withHeldObjectType(current, options?.definitions),
      options?.definitions,
    )
    // A combinator that only checks merges with the object member, sibling keys and defaults
    // kept, as an `allOf` does (#261). One that keeps `unevaluatedProperties` refuses a key on
    // the input it decodes, which `Schema.is` on a merged member never reads (#321).
    if (
      split !== undefined &&
      checkOnlySplit(split, options?.definitions) === undefined &&
      !keepsUnevaluated(split)
    ) {
      return node(split)
    }
    // Beside an `anyOf` / `oneOf`, which no struct merge joins the node's keys into, the merge
    // is kept and the key check runs on the input ahead of it (#381).
    const [splitMember, splitCombinator] = split?.allOf ?? []
    if (
      split !== undefined &&
      splitMember !== undefined &&
      splitCombinator !== undefined &&
      splitCombinator.allOf === undefined &&
      checkOnlySplit(split, options?.definitions) === undefined
    ) {
      // The key check reads these, the names the split put on the combinator included; the
      // union left decodes as a member of the merge.
      const {
        unevaluatedProperties: _unevaluated,
        'x-unevaluatedProperties-message': _message,
        patternProperties: _patterns,
        'x-patternProperties-message': _patternMessage,
        properties: _names,
        ...open
      } = splitCombinator
      // The node's default and wrappers go around the key check, so a missing key still reads
      // as optional with its default.
      const { allOf: _members, ...outer } = split
      const merged = node({ allOf: [splitMember, open] })
      return effectWrap(objectKeysCheck(merged, splitCombinator), outer)
    }
    if (split !== undefined) {
      const { allOf: members = [], ...outer } = split
      const [objectMember, combinator] = members
      if (objectMember !== undefined && combinator !== undefined) {
        const check = effectEncoded(objectMember, node(objectMember), options)
        // Only the combinator is decoded, so the keys the node names join it where they can.
        const joined = keepsUnevaluated(split)
          ? combinatorWithObjectKeys(split, options?.definitions)
          : undefined
        const decoded = node(joined ?? combinator)
        return effectWrap(
          `Schema.Unknown.check(Schema.makeFilter((input)=>${effectTakes(objectMember, check, 'input', options)})).pipe(Schema.decodeTo(${decoded}))`,
          outer,
        )
      }
    }
    const wireArray = (v: string) =>
      isStringWireParam ? effectPreprocess([wireArrayOnce('input')], v) : v
    // What reads a literal's input into the literal's type: on the wire the text is coerced,
    // and a 64-bit integer is a bigint wherever it comes from.
    const literalInput = (values: readonly unknown[]) => {
      if (values.every((v) => typeof v === 'number')) {
        if (isInt64(current)) return effectInt64Input(isWireCoerced)
        if (isWireCoerced) return effectWireNumericInput(wireNumericKind(current, values))
      }
      if (isWireCoerced && values.every((v) => typeof v === 'boolean')) return STRINGBOOL
      const texts = isWireCoerced ? mixedWireTexts(values) : undefined
      if (texts !== undefined && texts.length > 0) {
        // A 64-bit enum's number members are bigints, so its texts read as bigints (#407). A
        // fraction has no bigint and stays a number, as its literal does.
        const isBigint = isInt64(current)
        const [numberSchemas, numberTypes] = isBigint
          ? ['Schema.Number,Schema.BigInt', 'number | bigint']
          : ['Schema.Number', 'number']
        return `Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,${numberSchemas},Schema.Boolean]),SchemaTransformation.transform<string | ${numberTypes} | boolean, string>({decode:(input)=>${mixedWireRead(texts, 'input', isBigint)},encode:(output)=>globalThis.String(output)})))`
      }
      // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
      const read = !isWireCoerced && isInt64(current) ? mixedBigintRead(values, 'input') : undefined
      if (read !== undefined) {
        return `Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform({decode:(input)=>${read},encode:(output)=>output})))`
      }
      return undefined
    }

    if (current.$ref) {
      // The expression a `$ref` names, bare: the caller wraps it once with what the node
      // itself carries, a `default` or `nullable` beside the `$ref` included.
      const ref = (s: JSONSchema) => {
        if (s.$ref === undefined) return 'Schema.Unknown'
        const target = refTarget(s.$ref, rootName, isEffect, options)
        if (target.kind === 'lazy') {
          // In a document only a name declared after this one is read through a suspension.
          const bare = options?.cyclicRefs !== undefined && !options.cyclicRefs.has(target.name)
          return bare ? target.name : `Schema.suspend(() => ${target.name})`
        }
        return target.kind === 'value' ? target.name : 'Schema.Unknown'
      }
      const items = itemsSchemaOf(current.items)
      if (current.type === 'array' && items?.$ref) {
        // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
        // `allOf` of the reference and the array, so the node keeps its default, its wrappers
        // and, on the string wire, the read of a parameter sent once (#432). A document
        // reaches a generator in that form already (#466); this is a node handed over as is.
        return effect(sanitizeSchema(current), rootName, isEffect, options)
      }
      return effectWrap(ref(current), current)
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

    // A member that refers to a declaration of the document, read by its `const` or through
    // `Schema.suspend` alike.
    const readsDeclaration = (s: JSONSchema) =>
      s.$ref !== undefined && refTarget(s.$ref, rootName, isEffect, options).kind === 'lazy'

    // The `not` beside a combinator holds for the value that was sent (#723). A member may leave
    // out a key of it or read it into another value, so there the input is checked ahead of the
    // combinator, as it is ahead of a `Schema.suspend`, which takes no check. Where reading hands
    // the value back it is checked after, and the schema keeps its encoded type. On the string
    // wire the input is text, so the value read from it is checked (#724).
    const notCheck = (
      combinator: string,
      members: readonly JSONSchema[],
      owners: readonly JSONSchema[] = [current],
    ) => {
      const isSuspended = combinator.startsWith('Schema.suspend(')
      if (isStringWireParam && isSuspended) return combinator
      const isJoined =
        !isSuspended && (isStringWireParam || isReadAsSent(members, options?.definitions))
      const filters = owners.flatMap((owner) => {
        const { not: inner, ...beside } = owner
        const isNullTaken = owner !== current && isNullable(owner)
        if (!isPlainObject(inner)) return []
        const written = effectNotPredicate(inner, beside, isJoined)
        // The `null` of a nullable member passes; this node's own stands outside the check.
        const predicate = isNullTaken ? written?.replace(' => ', ' => input === null || ') : written
        return predicate === undefined
          ? []
          : [`Schema.makeFilter(${predicate}${effectErrorPart(beside['x-not-message'])})`]
      })
      if (filters.length === 0) return combinator
      return isJoined
        ? `${combinator}.check(${filters.join(',')})`
        : `Schema.Unknown.check(${filters.join(',')}).pipe(Schema.decodeTo(${combinator}))`
    }
    // On the string wire the keywords of a number and a string beside a union are checked on the
    // value it reads from the text, as the members of an `allOf` check it there (#845).
    const wireKeywords = isStringWireParam ? keywordsBesideUnion(current) : undefined
    const keywordCheck = (combinator: string) =>
      wireKeywords === undefined
        ? combinator
        : `${combinator}.check(${keywordFilters(wireKeywords).join(',')})`

    if (current.oneOf) {
      if (current.oneOf.length === 0) return effectWrap('Schema.Unknown', current)
      // A referenced member is held to the discriminator values that select it, so members
      // that overlap (subtypes of one base) do not both match.
      const discriminated = discriminatedMembers(current, current.oneOf, options?.definitions)
      const schemas = current.oneOf.map((s, i) => {
        const member = effect(s, rootName, isEffect, options)
        const values = discriminated?.members[i]?.values
        if (discriminated === undefined || values === undefined) return member
        const literal =
          values.length === 1
            ? `Schema.Literal(${JSON.stringify(values[0])})`
            : `Schema.Literals(${JSON.stringify(values)})`
        return intersect(
          [member, `Schema.Struct({${makeOwnKey(discriminated.propertyName)}:${literal}})`],
          [],
          undefined,
          [],
          readsDeclaration(s),
        )
      })
      const oneOfMessage = current['x-oneOf-message'] ?? current['x-error-message']
      const expr = `Schema.Union([${schemas.join(',')}])`
      return effectWrap(
        notCheck(
          keywordCheck(
            objectKeysCheck(
              oneOfMessage ? `${expr}.annotate(${effectError(oneOfMessage)})` : expr,
              current,
            ),
          ),
          current.oneOf,
        ),
        current,
      )
    }

    if (current.anyOf) {
      if (current.anyOf.length === 0) return effectWrap('Schema.Unknown', current)
      const schemas = current.anyOf.map((s) => effect(s, rootName, isEffect, options))
      const anyOfMessage =
        current['x-implication-message'] ?? current['x-anyOf-message'] ?? current['x-error-message']
      const expr = `Schema.Union([${schemas.join(',')}])`
      return effectWrap(
        notCheck(
          keywordCheck(
            objectKeysCheck(
              anyOfMessage ? `${expr}.annotate(${effectError(anyOfMessage)})` : expr,
              current,
            ),
          ),
          current.anyOf,
        ),
        current,
      )
    }

    if (current.allOf) {
      if (current.allOf.length === 0) return effectWrap('Schema.Unknown', current)
      const nullable = isNullable(current) || current.allOf.some(isNullTypeMember)
      const defaultValue = current.allOf.find(isDefaultOnlyMember)?.default
      const lifted = splitMemberNots(current.allOf)
      const owners = [current, ...lifted.owners]
      const members = foldAllOfMembers(
        lifted.members.filter((s) => !isShapelessMember(s)),
        isWireCoerced,
        (member) => bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined,
        options?.definitions,
        true,
      )
      const distributed = distributedUnion(members, options?.definitions)
      // A keyword-only member: the keywords apply when the value has their type.
      const schemas = (distributed === undefined ? members : [distributed]).map((s) =>
        isKeywordOnlyMember(s)
          ? `Schema.Unknown.check(${keywordFilters(s).join(',')})`
          : effect(s, rootName, isEffect, options),
      )
      if (schemas.length === 0) {
        return effectWrap(notCheck('Schema.Unknown', members, owners), { ...current, nullable })
      }
      const shadowFieldsOf = (all: readonly JSONSchema[]) => {
        const shadows = transformedShadows(all, options?.definitions, isWireCoerced)
        const emitted =
          shadows === undefined
            ? undefined
            : structMember(object(shadows, rootName, isEffect, options))
        return emitted?.struct
      }
      const intersected =
        schemas.length === 1 && schemas[0] !== undefined
          ? schemas[0]
          : intersect(
              schemas,
              // On the wire the merged field is the later member's text, which the shadowed
              // member's decoded type would refuse.
              isWireCoerced
                ? []
                : shadowedKeys(members, options?.definitions).flatMap((keys) =>
                    keys === undefined ? [] : [takes(keys, 'input')],
                  ),
              shadowFieldsOf(members),
              members,
              members.some(readsDeclaration),
            )
      const allOfMessage = current['x-allOf-message']
      const messaged = allOfMessage ? wholeValueMessage(intersected, allOfMessage) : intersected
      const baseResult = notCheck(objectKeysCheck(messaged, current), members, owners)
      // A default in a member of its own is the node's default (it wins over one beside the
      // `allOf`, as in Zod and Valibot), so it is wrapped as any default is: with the
      // annotations beside the `allOf`, read for the type the members give (#438).
      if (defaultValue !== undefined) {
        return effectWrap(baseResult, { ...current, nullable, default: defaultValue })
      }
      return effectWrap(baseResult, { ...current, nullable })
    }

    if (current.not) {
      const { not: inner, ...withoutNot } = current
      // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
      if (typeof inner !== 'object' || inner === null) return effectWrap('Schema.Unknown', current)
      const notMessage = current['x-not-message']
      const filterOpts = effectErrorPart(notMessage)
      const predicate = effectNotPredicate(inner, withoutNot)
      // The keywords beside `not` still hold, with or without a `type` among them (#653): the
      // predicate narrows what they take, not any value. Beside nothing that takes fewer values
      // than any, the node is the predicate alone.
      const base = effect(withKeysOfNot(withoutNot, inner), rootName, isEffect, options)
      if (withoutNot.type !== undefined || base !== effectWrap('Schema.Unknown', withoutNot)) {
        return predicate ? `${base}.check(Schema.makeFilter(${predicate}${filterOpts}))` : base
      }
      if (predicate) {
        return effectWrap(
          `Schema.Unknown.check(Schema.makeFilter(${predicate}${filterOpts}))`,
          current,
        )
      }
      return effectWrap('Schema.Unknown', current)
    }

    if (current.const !== undefined) {
      // v3.0: x-const-message overrides x-error-message for `const` mismatch.
      const constMessage = current['x-const-message'] ?? current['x-error-message']
      const literalCode =
        typeof current.const === 'number' && isInt64(current)
          ? `Schema.Literal(${bigintValueLiteral(current.const)})`
          : isComposite(current.const)
            ? deepEqualSchema([current.const])
            : current.const === null
              ? 'Schema.Null'
              : `Schema.Literal(${JSON.stringify(current.const)})`
      const withMessage = constMessage
        ? `${literalCode}.annotate(${effectError(constMessage)})`
        : literalCode
      const input = literalInput([current.const])
      return effectWrap(
        input ? `${input}.pipe(Schema.decodeTo(${withMessage}))` : withMessage,
        current,
      )
    }
    if (current.enum) {
      const values = current.enum.filter((value) => value !== null)
      const input = values.length > 0 ? literalInput(values) : undefined
      if (input === undefined) return effectWrap(_enum(enumWithoutWrappedNull(current)), current)
      // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
      const hasNull = values.length < current.enum.length
      const piped = `${input}.pipe(Schema.decodeTo(${_enum({ ...current, enum: values })}))`
      return effectWrap(
        hasNull && !isNullable(current) ? `Schema.NullOr(${piped})` : piped,
        current,
      )
    }
    if (current.properties) return effectWrap(object(current, rootName, isEffect, options), current)

    const types = normalizeTypes(current.type)
    const primitive = (primitiveType: string) => {
      if (primitiveType === 'string') return string(current)
      if (primitiveType === 'number') return number(current, { wire: isWireCoerced })
      if (primitiveType === 'integer') return integer(current, { wire: isWireCoerced })
      if (primitiveType !== 'boolean') return undefined
      const errorMessage = current['x-error-message']
      const base = isWireCoerced ? STRINGBOOL : 'Schema.Boolean'
      return errorMessage ? `${base}.annotate(${effectError(errorMessage)})` : base
    }
    if (isPrimitiveUnion(types, isWireCoerced)) {
      const members = unionPrimitiveTypes(types, isWireCoerced)
        .map(primitive)
        .filter((m) => m !== undefined)
      const message = current['x-error-message']
      const annotation = message ? `.annotate(${effectError(message)})` : ''
      return effectWrap(`Schema.Union([${members.join(',')}])${annotation}`, current)
    }
    for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
      if (!types.includes(primitiveType)) continue
      const expression = primitive(primitiveType)
      if (expression !== undefined) return effectWrap(expression, current)
    }

    if (types.includes('array')) {
      const elementMessageWrap = wholeValueMessage
      // v3.0: contains / minContains / maxContains as separate filters
      const containsChecks = (() => {
        const contains = current.contains
        // `contains: false` is a schema too: no element meets it.
        if (contains === undefined) return []
        const isFound = takes(contains, 'item', elementRead(current, options?.definitions))
        const minC = current.minContains
        const maxC = current.maxContains
        const errorMessage = current['x-error-message']
        const fallback = current['x-contains-message'] ?? errorMessage
        const out: string[] = []
        if (minC === undefined && maxC === undefined) {
          const containsArg = effectErrorPart(fallback)
          out.push(`Schema.makeFilter((input)=>input.some((item)=>${isFound})${containsArg})`)
        } else {
          const effectiveMin = minC ?? 1
          if (effectiveMin > 0) {
            const minContainsMessage = current['x-minContains-message'] ?? fallback
            const minContainsArg = effectErrorPart(minContainsMessage)
            out.push(
              `Schema.makeFilter((input)=>input.filter((item)=>${isFound}).length>=${effectiveMin}${minContainsArg})`,
            )
          }
          if (maxC !== undefined) {
            const maxContainsMessage = current['x-maxContains-message'] ?? fallback
            const maxContainsArg = effectErrorPart(maxContainsMessage)
            out.push(
              `Schema.makeFilter((input)=>input.filter((item)=>${isFound}).length<=${maxC}${maxContainsArg})`,
            )
          }
        }
        return out
      })()
      if (current.prefixItems !== undefined && current.prefixItems.length > 0) {
        // A position `minItems` does not reach may be left out (`Schema.optionalKey`), and
        // the elements after the prefix are the rest of a `Schema.TupleWithRest`: `items`,
        // `unevaluatedItems`, or any value. A closed tuple is a `Schema.Tuple` (#328).
        const shape = tupleShape(current)
        const items = shape.prefix.map((s, i) => {
          const item = effect(s, rootName, isEffect, options)
          return i < shape.required ? item : `Schema.optionalKey(${item})`
        })
        const tuple = `Schema.Tuple([${items.join(',')}])`
        const nodeMessage = current['x-error-message']
        const annotation = nodeMessage ? `.annotate(${effectError(nodeMessage)})` : ''
        const { restMessage } = shape
        const restSchema =
          typeof shape.rest === 'object'
            ? effect(shape.rest, rootName, isEffect, options)
            : 'Schema.Unknown'
        const positions =
          shape.rest === 'closed' ? tuple : `Schema.TupleWithRest(${tuple},[${restSchema}])`
        const lengths = [
          ...(shape.min === undefined
            ? []
            : [
                `Schema.isMinLength(${shape.min}${effectErrorPart(current['x-minItems-message'] ?? current['x-length-message']).slice(1)})`,
              ]),
          ...(shape.max === undefined
            ? []
            : [
                `Schema.isMaxLength(${shape.max}${effectErrorPart(current['x-maxItems-message'] ?? current['x-length-message']).slice(1)})`,
              ]),
          ...containsChecks,
        ]
        const tupleExpr = `${positions}${annotation}${lengths.length === 0 ? '' : `.check(${lengths.join(',')})`}`
        const prefixItemsMessage = current['x-prefixItems-message']
        const wrapped = prefixItemsMessage
          ? elementMessageWrap(tupleExpr, prefixItemsMessage)
          : tupleExpr
        const restTest =
          typeof shape.rest === 'object'
            ? `input.slice(${shape.prefix.length}).every((item)=>${effectTakes(shape.rest, effectEncoded(shape.rest, restSchema, options), 'item', options)})`
            : `input.length<=${shape.prefix.length}`
        const checked =
          restMessage === undefined
            ? wrapped
            : `Schema.Unknown.check(Schema.makeFilter((input)=>!globalThis.Array.isArray(input)||${restTest}${effectErrorPart(restMessage)})).pipe(Schema.decodeTo(${wrapped}))`
        return effectWrap(wireArray(checked), current)
      }
      // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
      const element = arrayElementOf(current)
      const items =
        element.schema === false
          ? 'Schema.Never'
          : element.schema === undefined
            ? 'Schema.Unknown'
            : effect(element.schema, rootName, isEffect, options)
      const itemsMessage = element.message
      const nodeMessage = current['x-error-message']
      const annotation = nodeMessage ? `.annotate(${effectError(nodeMessage)})` : ''
      const arrayBase = `Schema.Array(${items})${annotation}`
      const base = itemsMessage ? elementMessageWrap(arrayBase, itemsMessage) : arrayBase
      const isFixedLength = hasFixedItemCount(current)
      // Per-keyword array messages; one with none of its own reports the node's (#358).
      const lengthMessage = current['x-length-message']
      const minItemsMessage = current['x-minItems-message'] ?? lengthMessage ?? nodeMessage
      const minArg = effectErrorPart(minItemsMessage)
      const maxItemsMessage = current['x-maxItems-message'] ?? lengthMessage ?? nodeMessage
      const maxArg = effectErrorPart(maxItemsMessage)
      const tupleItemsMessage = minItemsMessage ?? maxItemsMessage
      const sizeArg = effectErrorPart(tupleItemsMessage)
      const uniqueItemsMessage = current['x-uniqueItems-message'] ?? nodeMessage
      const uniqueArg = effectErrorPart(uniqueItemsMessage)
      const isUniqueOnInput =
        current.uniqueItems === true && !readsItemsAsSent(current, options?.definitions)
      // unevaluatedItems is handled in the prefixItems branch; with `items` alone,
      // JSON Schema 2020-12 §11.3 makes the keyword redundant.
      const checks = [
        isFixedLength
          ? `Schema.isBetweenLength(${current.minItems},${current.minItems}${sizeArg})`
          : undefined,
        !isFixedLength && typeof current.minItems === 'number'
          ? `Schema.isMinLength(${current.minItems}${minArg})`
          : undefined,
        !isFixedLength && typeof current.maxItems === 'number'
          ? `Schema.isMaxLength(${current.maxItems}${maxArg})`
          : undefined,
        current.uniqueItems === true && !isUniqueOnInput
          ? `Schema.isUnique(${uniqueArg.slice(1)})`
          : undefined,
        ...containsChecks,
      ].filter((v) => v !== undefined)
      const arrayExpr = checks.length > 0 ? `${base}.check(${checks.join(',')})` : base
      // `Schema.isUnique` compares by Effect equality, which reads an object by its content, so
      // it runs on the input when reading an element may drop a key or fill a default (#641).
      const checked = isUniqueOnInput
        ? `Schema.Array(Schema.Unknown).check(Schema.isUnique(${uniqueArg.slice(1)})).pipe(Schema.decodeTo(${arrayExpr}))`
        : arrayExpr
      return effectWrap(wireArray(checked), current)
    }

    if (types.includes('object')) {
      return effectWrap(object(current, rootName, isEffect, options), current)
    }
    if (types.includes('date')) {
      if (isWireCoerced) return effectWrap('Schema.DateFromString', current)
      return effectWrap('Schema.Date', current)
    }
    if (types.length === 1 && types[0] === 'null') {
      return effectWrap('Schema.Null', current, { nullSchema: true })
    }

    // An `allOf` member that is only `additionalProperties` still constrains every value.
    if (typeof current.additionalProperties === 'object') {
      return effectWrap(object(current, rootName, isEffect, options), current)
    }
    // Keywords of one type, with no `type`, hold only when the value has that type (#170, #465).
    const test = untypedChecks(current)
      .map((check) => `(${untypedGuard(check.kind, 'input')}||${takes(check.schema, 'input')})`)
      .join('&&')
    const filters = [
      ...(isUntypedObjectCheck(current) ? untypedObjectFilters(current) : []),
      ...(test === ''
        ? []
        : [`Schema.makeFilter((input)=>${test}${effectErrorPart(current['x-error-message'])})`]),
    ]
    return effectWrap(
      filters.length > 0 ? `Schema.Unknown.check(${filters.join(',')})` : 'Schema.Unknown',
      current,
    )
  }

  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const inner = effect(schema, rootName, isEffect, withoutParameterSerialization(options))
    const jsonReader = `Schema.decodeTo(Schema.Unknown,SchemaTransformation.transformEffect<unknown,unknown>({decode:(input)=>${jsonTextBody('input', "return Effect.fail(new SchemaIssue.InvalidValue({message:'Invalid JSON'},input))", (value) => `Effect.succeed(${value})`)},encode:(output)=>Effect.succeed(output)}))`
    const readers = parameterReaders(schema, options, 'input', jsonReader)
    if (isJsonParameter(options)) {
      // A parameter read as JSON takes the value of its schema: the readers are cast to a codec
      // whose encoded side is the one of `inner`, which an arrow called on it names (#873).
      const encoded = `typeof s.Encoded${options?.allowEmptyValue === true ? "|''" : ''}`
      return `((s)=>${effectPreprocess(readers, 's')} as Schema.Codec<typeof s.Type,${encoded},typeof s.DecodingServices,typeof s.EncodingServices>)(${inner})`
    }
    return effectPreprocess(readers, inner)
  }
  return node(schema)
}
