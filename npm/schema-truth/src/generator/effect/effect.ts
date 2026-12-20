import { DEFAULT_ROOT_NAME } from '../../constants/index.js'
import {
  hasFixedItemCount,
  isComposite,
  isDefaultOnlyMember,
  isFalseSchema,
  isNullable,
  isNullTypeMember,
  isShapelessMember,
  isStringWireLocation,
  isUntypedObjectCheck,
  isRecord,
} from '../../guard/index.js'
import { bigintFormatOf, bigintValueLiteral, isBigintSchema } from '../../helper/bigint.js'
import {
  enumWithoutWrappedNull,
  constraintChecks,
  effectPreprocess,
  effectWrap as _effectWrap,
  foldAllOfMembers,
  hasParameterSerialization,
  impliedWireType,
  isKeywordOnlyMember,
  isNullTextRead,
  isPrimitiveUnion,
  itemsSchemaOf,
  isBigintFormat,
  conditionalOutsideObject,
  notPredicate,
  soleKeyword,
  valueListLiteral,
  parameterReaders,
  refTarget,
  stringboolPattern,
  stringboolTruthyPattern,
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
} from '../../helper/index.js'
import type { EffectWrapOptions, SchemaDefinitions } from '../../helper/index.js'
import { regexScope } from '../../helper/regex.js'
import type { EmitOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import {
  definitionOf,
  effectError,
  effectErrorPart,
  makeOwnKey,
  normalizeTypes,
  coerceDefault,
} from '../../utils/index.js'
import { _enum, deepEqualSchema } from './enum.js'
import { int64Input, integer, isInt64 } from './integer.js'
import { number, wireNumericInput } from './number.js'
import { object } from './object.js'
import { string } from './string.js'

/**
 * The boolean spellings of the wire, read into a boolean as `z.stringbool()` reads them:
 * `true` / `1` / `yes` / `on` / `y` / `enabled` and their opposites, in any case. v3
 * shipped a `Schema.BooleanFromString` for `true` / `false`; v4 has no such schema, so
 * the transformation is spelled out.
 */
function stringbool() {
  return (
    `Schema.String.check(Schema.isPattern(${stringboolPattern()})).pipe(Schema.decodeTo(Schema.Boolean,` +
    `SchemaTransformation.transform({decode:(input)=>${stringboolTruthyPattern()}.test(input),` +
    `encode:(output)=>output?"true":"false"})))`
  )
}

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
  messages: readonly (string | undefined)[] = [],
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
      ...shadowChecks.map((s) => `Schema.makeFilter((input)=>Schema.is(${s})(input))`),
    ]
    return checks.length === 0 ? open : `${open}.check(${checks.join(',')})`
  }
  // A `Schema.suspend` takes no check, and a check on a decoded struct no longer sees the
  // keys the struct strips: the input is decoded through every member and the decoded
  // objects are merged, so each member's defaults and conversions apply. The declared
  // schema says the value has every member's type.
  if (schemas.some((s) => s.startsWith('Schema.suspend('))) {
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
  // says whether the member takes the value, so a message inside it would go unseen.
  const checks = rest.map(
    (s, i) =>
      `Schema.makeFilter((input)=>Schema.is(${s})(input)${effectErrorPart(messages[i + 1])})`,
  )
  return `${first}.check(${checks.join(',')})`
}

/**
 * The message an `allOf` member reports as a whole: a union's is its keyword's, as it
 * reports on its own, and any other member's is its `x-error-message`.
 */
function memberMessage(member: JSONSchema) {
  if (member.oneOf !== undefined) return member['x-oneOf-message'] ?? member['x-error-message']
  if (member.anyOf !== undefined) {
    return member['x-implication-message'] ?? member['x-anyOf-message'] ?? member['x-error-message']
  }
  return member['x-error-message']
}

/** The properties a struct built from `schema` declares, with the names it requires. */
type DeclaredProperties = {
  readonly properties: { readonly [name: string]: JSONSchema }
  readonly required: readonly string[]
}

/**
 * The properties a struct built from `schema` declares: its own and those of its `allOf`
 * members, a `$ref` read as the definition it names, once per walk. A name declared more than
 * once holds every schema it is declared with.
 */
function declaredProperties(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  reading: ReadonlySet<string> = new Set(),
): DeclaredProperties {
  const target =
    schema.$ref === undefined || reading.has(schema.$ref)
      ? undefined
      : definitionOf(schema.$ref, definitions)
  const next = schema.$ref === undefined ? reading : new Set([...reading, schema.$ref])
  const parts = [
    { properties: schema.properties ?? {}, required: schema.required ?? [] },
    ...(schema.allOf ?? []).map((member) => declaredProperties(member, definitions, next)),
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

/** Whether `schema` holds nothing: `{}`. */
function isEmptySchema(schema: unknown) {
  return isRecord(schema) && Object.keys(schema).length === 0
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
    const held = all.filter((schema) => !isEmptySchema(schema))
    const [only] = held
    if (all.length < 2 || only === undefined) return []
    if (!isWire && !held.some((schema) => transformsValues(schema, definitions))) return []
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
      return ![own, ...shadows].some((schema) => transformsValues(schema, definitions))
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
 * Replace every decoding failure of `inner` with a single message.
 *
 * v4 annotates a node with a plain `message` string, but that only covers
 * issues the node itself reports — a missing or mistyped key is reported
 * deeper and keeps its own message. Validating the whole value through one
 * filter and then decoding restores the v3 `transformOrFail` behaviour of
 * collapsing any failure into the given message, and `decodeTo` carries the
 * inner schema's type through.
 */
export function wholeValueMessage(inner: string, message: string) {
  return `Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(${inner})(input),${effectError(message)})).pipe(Schema.decodeTo(${inner}))`
}

/**
 * An `allOf`, `anyOf` or `oneOf` with `patternProperties` or `unevaluatedProperties` beside
 * it (#381): the members'
 * structs strip what they do not declare, so the keys are checked on the input before it is
 * decoded — a key a pattern matches against that pattern's schema, a key no member
 * evaluates against `unevaluatedProperties`. `inner` as given when there is nothing to check.
 */
function objectKeysCheck(
  inner: string,
  schema: JSONSchema,
  rootName: string,
  isEffect: boolean,
  options: EmitOptions | undefined,
) {
  const filters = objectKeysFilters(schema, rootName, isEffect, options)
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
function objectKeysFilters(
  schema: JSONSchema,
  rootName: string,
  isEffect: boolean,
  options: EmitOptions | undefined,
) {
  const patterns = Object.entries(schema.patternProperties ?? {})
  const unevaluated = schema.unevaluatedProperties
  const unevaluatedSchema = typeof unevaluated === 'object' ? unevaluated : undefined
  const evaluated =
    unevaluated === false || unevaluatedSchema !== undefined
      ? evaluatedProperties(schema, options?.definitions)
      : undefined
  // The value `v` of the key `k` is held to the schema's encoded side, the side it is read from.
  const held = (s: JSONSchema, message: string | undefined) =>
    `const result=Schema.decodeUnknownResult(Schema.toEncoded(${effect(s, rootName, isEffect, options)}))(v);if(result._tag==='Failure')return {path:[k],issue:${message === undefined ? 'result.failure.issue' : JSON.stringify(message)}}`
  const patternMessage = schema['x-patternProperties-message'] ?? schema['x-error-message']
  const message = schema['x-unevaluatedProperties-message'] ?? schema['x-error-message']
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
  // The parameter's serialization reads the root's text; the nodes under it see none.
  if (hasParameterSerialization(options)) {
    const inner = effect(schema, rootName, isEffect, withoutParameterSerialization(options))
    return effectPreprocess(parameterReaders(schema, options, 'input'), inner)
  }
  return node(schema, rootName, isEffect, options)
}

/** A keyword-only `allOf` member: the keywords apply when the value has their type. */
function keywordConstraint(schema: JSONSchema) {
  const filters = constraintChecks(schema, 'input').map(
    ({ predicate, message }) =>
      `Schema.makeFilter((input) => ${predicate}${effectErrorPart(message)})`,
  )
  return `Schema.Unknown.check(${filters.join(',')})`
}

function node(
  schema: JSONSchema,
  rootName: string,
  isEffect: boolean,
  options: EmitOptions | undefined,
): string {
  // The boolean schema `false` matches no value, wherever it sits (a property, a member).
  if (isFalseSchema(schema)) return 'Schema.Never'
  // `x-codec` is a complete expression of the library that replaces the node, whatever the
  // node is (#610). Read only with `unsafeCodeExtensions`.
  const codec = readCodeExtension(schema, 'x-codec', options)
  if (codec !== undefined) return codec
  // A conditional on a node that is not an object is checked on the value the node read.
  const conditional = conditionalOutsideObject(schema)
  if (conditional !== undefined) {
    const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
    const ifSchema = effect(condition, rootName, isEffect, options)
    const filters = [
      ...(consequent === undefined
        ? []
        : [
            `Schema.makeFilter((input)=>!Schema.is(${ifSchema})(input)||Schema.is(${effect(consequent, rootName, isEffect, options)})(input)${effectErrorPart(thenMessage)})`,
          ]),
      ...(alternative === undefined
        ? []
        : [
            `Schema.makeFilter((input)=>Schema.is(${ifSchema})(input)||Schema.is(${effect(alternative, rootName, isEffect, options)})(input)${effectErrorPart(elseMessage)})`,
          ]),
    ]
    return `${node(rest, rootName, isEffect, options)}.check(${filters.join(',')})`
  }
  const isStringWireParam = isStringWireLocation(options?.paramIn)
  const isWireCoerced = isStringWireParam && schema['x-coerce'] !== false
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
  const additionalSplit = additionalBesideCombinator(schema, options?.definitions, 'input')
  if (additionalSplit !== undefined) {
    const { allOf: [rest, keys] = [], ...outer } = additionalSplit
    if (rest === undefined || keys === undefined) {
      return node(additionalSplit, rootName, isEffect, options)
    }
    // The key member's filters run on the input and report a refused key at its path, with
    // `x-additionalProperties-message`, else the node's `x-error-message` (#309, #333).
    const filters = objectKeysFilters(keys, rootName, isEffect, options)
    const decoded = node(rest, rootName, isEffect, options)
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
  const split = objectBesideCombinator(schema, options?.definitions)
  // A combinator that only checks merges with the object member, sibling keys and defaults
  // kept, as an `allOf` does (#261). One that keeps `unevaluatedProperties` refuses a key on
  // the input it decodes, which `Schema.is` on a merged member never reads (#321).
  if (
    split !== undefined &&
    checkOnlySplit(split, options?.definitions) === undefined &&
    !keepsUnevaluated(split)
  ) {
    return node(split, rootName, isEffect, options)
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
    const merged = node({ allOf: [splitMember, open] }, rootName, isEffect, options)
    return effectWrap(objectKeysCheck(merged, splitCombinator, rootName, isEffect, options), outer)
  }
  if (split !== undefined) {
    const { allOf: members = [], ...outer } = split
    const [objectMember, combinator] = members
    if (objectMember !== undefined && combinator !== undefined) {
      const check = node(objectMember, rootName, isEffect, options)
      // Only the combinator is decoded, so the keys the node names join it where they can.
      const joined = keepsUnevaluated(split)
        ? combinatorWithObjectKeys(split, options?.definitions)
        : undefined
      const decoded = node(joined ?? combinator, rootName, isEffect, options)
      return effectWrap(
        `Schema.Unknown.check(Schema.makeFilter((input)=>Schema.is(Schema.toEncoded(${check}))(input))).pipe(Schema.decodeTo(${decoded}))`,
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
      if (isInt64(schema)) return int64Input(isWireCoerced)
      if (isWireCoerced) return wireNumericInput(wireNumericKind(schema, values))
    }
    if (isWireCoerced && values.every((v) => typeof v === 'boolean')) return stringbool()
    const texts = isWireCoerced ? mixedWireTexts(values) : undefined
    if (texts !== undefined && texts.length > 0) {
      // A 64-bit enum's number members are bigints, so its texts read as bigints (#407). A
      // fraction has no bigint and stays a number, as its literal does.
      const isBigint = isInt64(schema)
      const [numberSchemas, numberTypes] = isBigint
        ? ['Schema.Number,Schema.BigInt', 'number | bigint']
        : ['Schema.Number', 'number']
      return `Schema.String.pipe(Schema.decodeTo(Schema.Union([Schema.String,${numberSchemas},Schema.Boolean]),SchemaTransformation.transform<string | ${numberTypes} | boolean, string>({decode:(input)=>${mixedWireRead(texts, 'input', isBigint)},encode:(output)=>globalThis.String(output)})))`
    }
    // Off the wire a JSON value is read into a 64-bit mixed enum's bigint members (#418).
    const read = !isWireCoerced && isInt64(schema) ? mixedBigintRead(values, 'input') : undefined
    if (read !== undefined) {
      return `Schema.Unknown.pipe(Schema.decodeTo(Schema.Unknown,SchemaTransformation.transform({decode:(input)=>${read},encode:(output)=>output})))`
    }
    return undefined
  }

  if (schema.$ref) {
    // The expression a `$ref` names, bare: the caller wraps it once with what the node
    // itself carries, a `default` or `nullable` beside the `$ref` included.
    const ref = (s: JSONSchema) => {
      if (s.$ref === undefined) return 'Schema.Unknown'
      const target = refTarget(s.$ref, rootName, isEffect, options?.openapi)
      if (target.kind === 'lazy') return `Schema.suspend(() => ${target.name})`
      return target.kind === 'value' ? target.name : 'Schema.Unknown'
    }
    const items = itemsSchemaOf(schema.items)
    if (schema.type === 'array' && items?.$ref) {
      // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
      // `allOf` of the reference and the array, so the node keeps its default, its wrappers
      // and, on the string wire, the read of a parameter sent once (#432). A document
      // reaches a generator in that form already (#466); this is a node handed over as is.
      return effect(sanitizeSchema(schema), rootName, isEffect, options)
    }
    return effectWrap(ref(schema), schema)
  }

  // On the wire a value is text whatever its schema, so a typeless constraint says which
  // type to read the text as.
  const impliedType = isWireCoerced ? impliedWireType(schema) : undefined
  if (impliedType !== undefined) {
    return node({ ...schema, type: impliedType }, rootName, isEffect, options)
  }

  // A type beside a union applies with it: the two are the members of an `allOf` (#622).
  // On the string wire the node is read as it is written (see `typeBesideUnion`).
  const typed = isStringWireParam ? undefined : typeBesideUnion(schema, options?.definitions)
  if (typed !== undefined) return node(typed, rootName, isEffect, options)

  if (schema.oneOf) {
    if (schema.oneOf.length === 0) return effectWrap('Schema.Unknown', schema)
    // A referenced member is held to the discriminator values that select it, so members
    // that overlap (subtypes of one base) do not both match.
    const discriminated = discriminatedMembers(schema, schema.oneOf, options?.definitions)
    const schemas = schema.oneOf.map((s, i) => {
      const member = effect(s, rootName, isEffect, options)
      const values = discriminated?.members[i]?.values
      if (discriminated === undefined || values === undefined) return member
      const literal =
        values.length === 1
          ? `Schema.Literal(${JSON.stringify(values[0])})`
          : `Schema.Literals(${JSON.stringify(values)})`
      return intersect([
        member,
        `Schema.Struct({${makeOwnKey(discriminated.propertyName)}:${literal}})`,
      ])
    })
    const oneOfMessage = schema['x-oneOf-message'] ?? schema['x-error-message']
    const expr = `Schema.Union([${schemas.join(',')}])`
    return effectWrap(
      objectKeysCheck(
        oneOfMessage ? `${expr}.annotate(${effectError(oneOfMessage)})` : expr,
        schema,
        rootName,
        isEffect,
        options,
      ),
      schema,
    )
  }

  if (schema.anyOf) {
    if (schema.anyOf.length === 0) return effectWrap('Schema.Unknown', schema)
    const schemas = schema.anyOf.map((s) => effect(s, rootName, isEffect, options))
    const anyOfMessage =
      schema['x-implication-message'] ?? schema['x-anyOf-message'] ?? schema['x-error-message']
    const expr = `Schema.Union([${schemas.join(',')}])`
    return effectWrap(
      objectKeysCheck(
        anyOfMessage ? `${expr}.annotate(${effectError(anyOfMessage)})` : expr,
        schema,
        rootName,
        isEffect,
        options,
      ),
      schema,
    )
  }

  if (schema.allOf) {
    if (schema.allOf.length === 0) return effectWrap('Schema.Unknown', schema)
    const nullable = isNullable(schema) || schema.allOf.some(isNullTypeMember)
    const defaultValue = schema.allOf.find(isDefaultOnlyMember)?.default
    const members = foldAllOfMembers(
      schema.allOf.filter((s) => !isShapelessMember(s)),
      isWireCoerced,
      (member) => bigintFormatOf(member, options?.definitions, isBigintSchema) !== undefined,
    )
    const schemas = members.map((s) =>
      isKeywordOnlyMember(s) ? keywordConstraint(s) : effect(s, rootName, isEffect, options),
    )
    if (schemas.length === 0) return effectWrap('Schema.Unknown', { ...schema, nullable })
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
                  keys === undefined ? [] : [effect(keys, rootName, isEffect, options)],
                ),
            shadowFieldsOf(members),
            members.map(memberMessage),
          )
    const allOfMessage = schema['x-allOf-message']
    const messaged = allOfMessage ? wholeValueMessage(intersected, allOfMessage) : intersected
    const baseResult = objectKeysCheck(messaged, schema, rootName, isEffect, options)
    // A default in a member of its own is the node's default (it wins over one beside the
    // `allOf`, as in Zod and Valibot), so it is wrapped as any default is: with the
    // annotations beside the `allOf`, read for the type the members give (#438).
    if (defaultValue !== undefined) {
      return effectWrap(baseResult, { ...schema, nullable, default: defaultValue })
    }
    return effectWrap(baseResult, { ...schema, nullable })
  }

  if (schema.not) {
    const { not: inner, ...withoutNot } = schema
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
    if (typeof inner !== 'object' || inner === null) return effectWrap('Schema.Unknown', schema)
    const notMessage = schema['x-not-message']
    const filterOpts = effectErrorPart(notMessage)
    const predicate = (() => {
      const bigint = isBigintFormat(withoutNot)
      const shared = notPredicate(inner, 'input', 'input', bigint)
      if (shared !== undefined) return shared
      if (soleKeyword(inner) === 'enum' && Array.isArray(inner.enum)) {
        // `Array<string>.includes(unknown)` is a type error (the predicate's `input`
        // is `unknown`); compare via `.some(===)` which accepts any operand.
        return `(input) => !${valueListLiteral(inner.enum, bigint)}.some((item) => item === input)`
      }
      if (inner.$ref) return undefined
      // Anything else is refused when the inner schema, read whole, takes the value. An
      // inner schema read as any value (an unknown keyword, a `format` with no type) is
      // left out: refusing every value for a keyword it cannot check would be worse.
      const whole = effect(inner, rootName, isEffect, options)
      return whole === 'Schema.Unknown' ? undefined : `(input) => !Schema.is(${whole})(input)`
    })()
    // The keywords beside `not` still hold, with or without a `type` among them (#653): the
    // predicate narrows what they take, not any value. Beside nothing that takes fewer values
    // than any, the node is the predicate alone.
    const base = effect(withoutNot, rootName, isEffect, options)
    if (withoutNot.type !== undefined || base !== effectWrap('Schema.Unknown', withoutNot)) {
      return predicate ? `${base}.check(Schema.makeFilter(${predicate}${filterOpts}))` : base
    }
    if (predicate) {
      return effectWrap(
        `Schema.Unknown.check(Schema.makeFilter(${predicate}${filterOpts}))`,
        schema,
      )
    }
    return effectWrap('Schema.Unknown', schema)
  }

  if (schema.const !== undefined) {
    // v3.0: x-const-message overrides x-error-message for `const` mismatch.
    const constMessage = schema['x-const-message'] ?? schema['x-error-message']
    const literalCode =
      typeof schema.const === 'number' && isInt64(schema)
        ? `Schema.Literal(${bigintValueLiteral(schema.const)})`
        : isComposite(schema.const)
          ? deepEqualSchema([schema.const])
          : `Schema.Literal(${JSON.stringify(schema.const)})`
    const withMessage = constMessage
      ? `${literalCode}.annotate(${effectError(constMessage)})`
      : literalCode
    const input = literalInput([schema.const])
    return effectWrap(
      input ? `${input}.pipe(Schema.decodeTo(${withMessage}))` : withMessage,
      schema,
    )
  }
  if (schema.enum) {
    const values = schema.enum.filter((value) => value !== null)
    const input = values.length > 0 ? literalInput(values) : undefined
    if (input === undefined) return effectWrap(_enum(enumWithoutWrappedNull(schema)), schema)
    // `null` is matched ahead of the coercion, which would read it as `0` or `false`.
    const hasNull = values.length < schema.enum.length
    const piped = `${input}.pipe(Schema.decodeTo(${_enum({ ...schema, enum: values })}))`
    return effectWrap(hasNull && !isNullable(schema) ? `Schema.NullOr(${piped})` : piped, schema)
  }
  if (schema.properties) return effectWrap(object(schema, rootName, isEffect, options), schema)

  const types = normalizeTypes(schema.type)
  const primitive = (primitiveType: string) => {
    if (primitiveType === 'string') return string(schema)
    if (primitiveType === 'number') return number(schema, { wire: isWireCoerced })
    if (primitiveType === 'integer') return integer(schema, { wire: isWireCoerced })
    if (primitiveType !== 'boolean') return undefined
    const errorMessage = schema['x-error-message']
    const base = isWireCoerced ? stringbool() : 'Schema.Boolean'
    return errorMessage ? `${base}.annotate(${effectError(errorMessage)})` : base
  }
  if (isPrimitiveUnion(types, isWireCoerced)) {
    const members = unionPrimitiveTypes(types, isWireCoerced)
      .map(primitive)
      .filter((m) => m !== undefined)
    return effectWrap(`Schema.Union([${members.join(',')}])`, schema)
  }
  for (const primitiveType of ['string', 'number', 'integer', 'boolean']) {
    if (!types.includes(primitiveType)) continue
    const expression = primitive(primitiveType)
    if (expression !== undefined) return effectWrap(expression, schema)
  }

  if (types.includes('array')) {
    const elementMessageWrap = wholeValueMessage
    if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) {
      // A position `minItems` does not reach may be left out (`Schema.optionalKey`), and
      // the elements after the prefix are the rest of a `Schema.TupleWithRest`: `items`,
      // `unevaluatedItems`, or any value. A closed tuple is a `Schema.Tuple` (#328).
      const shape = tupleShape(schema)
      const items = shape.prefix.map((s, i) => {
        const item = effect(s, rootName, isEffect, options)
        return i < shape.required ? item : `Schema.optionalKey(${item})`
      })
      const tuple = `Schema.Tuple([${items.join(',')}])`
      const positions =
        shape.rest === 'closed'
          ? tuple
          : `Schema.TupleWithRest(${tuple},[${shape.rest === 'open' ? 'Schema.Unknown' : effect(shape.rest, rootName, isEffect, options)}])`
      const lengths = [
        ...(shape.min === undefined
          ? []
          : [
              `Schema.isMinLength(${shape.min}${effectErrorPart(schema['x-minItems-message'] ?? schema['x-length-message']).slice(1)})`,
            ]),
        ...(shape.max === undefined
          ? []
          : [
              `Schema.isMaxLength(${shape.max}${effectErrorPart(schema['x-maxItems-message'] ?? schema['x-length-message']).slice(1)})`,
            ]),
      ]
      const tupleExpr =
        lengths.length === 0 ? positions : `${positions}.check(${lengths.join(',')})`
      const prefixItemsMessage = schema['x-prefixItems-message']
      const wrapped = prefixItemsMessage
        ? elementMessageWrap(tupleExpr, prefixItemsMessage)
        : tupleExpr
      return effectWrap(wireArray(wrapped), schema)
    }
    // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
    const element = arrayElementOf(schema)
    const items =
      element.schema === false
        ? 'Schema.Never'
        : element.schema === undefined
          ? 'Schema.Unknown'
          : effect(element.schema, rootName, isEffect, options)
    const itemsMessage = element.message
    const arrayBase = `Schema.Array(${items})`
    const base = itemsMessage ? elementMessageWrap(arrayBase, itemsMessage) : arrayBase
    const isFixedLength = hasFixedItemCount(schema)
    // Per-keyword array messages; one with none of its own reports the node's (#358).
    const nodeMessage = schema['x-error-message']
    const lengthMessage = schema['x-length-message']
    const minItemsMessage = schema['x-minItems-message'] ?? lengthMessage ?? nodeMessage
    const minArg = effectErrorPart(minItemsMessage)
    const maxItemsMessage = schema['x-maxItems-message'] ?? lengthMessage ?? nodeMessage
    const maxArg = effectErrorPart(maxItemsMessage)
    const tupleItemsMessage = minItemsMessage ?? maxItemsMessage
    const sizeArg = effectErrorPart(tupleItemsMessage)
    const uniqueItemsMessage = schema['x-uniqueItems-message'] ?? nodeMessage
    const uniqueArg = effectErrorPart(uniqueItemsMessage)
    const isUniqueOnInput =
      schema.uniqueItems === true && !readsItemsAsSent(schema, options?.definitions)
    // v3.0: contains / minContains / maxContains as separate filters
    const containsChecks = (() => {
      const contains = schema.contains
      // `contains: false` is a schema too: no element meets it.
      if (contains === undefined) return []
      const containsSchema = effect(contains, rootName, isEffect, options)
      const minC = schema.minContains
      const maxC = schema.maxContains
      const errorMessage = schema['x-error-message']
      const fallback = schema['x-contains-message'] ?? errorMessage
      const out: string[] = []
      if (minC === undefined && maxC === undefined) {
        const containsArg = effectErrorPart(fallback)
        out.push(
          `Schema.makeFilter((input)=>input.some((item)=>Schema.is(${containsSchema})(item))${containsArg})`,
        )
      } else {
        const effectiveMin = minC ?? 1
        if (effectiveMin > 0) {
          const minContainsMessage = schema['x-minContains-message'] ?? fallback
          const minContainsArg = effectErrorPart(minContainsMessage)
          out.push(
            `Schema.makeFilter((input)=>input.filter((item)=>Schema.is(${containsSchema})(item)).length>=${effectiveMin}${minContainsArg})`,
          )
        }
        if (maxC !== undefined) {
          const maxContainsMessage = schema['x-maxContains-message'] ?? fallback
          const maxContainsArg = effectErrorPart(maxContainsMessage)
          out.push(
            `Schema.makeFilter((input)=>input.filter((item)=>Schema.is(${containsSchema})(item)).length<=${maxC}${maxContainsArg})`,
          )
        }
      }
      return out
    })()
    // unevaluatedItems is handled in the prefixItems branch; with `items` alone,
    // JSON Schema 2020-12 §11.3 makes the keyword redundant.
    const checks = [
      isFixedLength
        ? `Schema.isBetweenLength(${schema.minItems},${schema.minItems}${sizeArg})`
        : undefined,
      !isFixedLength && typeof schema.minItems === 'number'
        ? `Schema.isMinLength(${schema.minItems}${minArg})`
        : undefined,
      !isFixedLength && typeof schema.maxItems === 'number'
        ? `Schema.isMaxLength(${schema.maxItems}${maxArg})`
        : undefined,
      schema.uniqueItems === true && !isUniqueOnInput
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
    return effectWrap(wireArray(checked), schema)
  }

  if (types.includes('object')) {
    return effectWrap(object(schema, rootName, isEffect, options), schema)
  }
  if (types.includes('date')) {
    if (isWireCoerced) return effectWrap('Schema.DateFromString', schema)
    return effectWrap('Schema.Date', schema)
  }
  if (types.length === 1 && types[0] === 'null') {
    return effectWrap('Schema.Null', schema, { nullSchema: true })
  }

  // An `allOf` member that is only `additionalProperties` still constrains every value.
  if (typeof schema.additionalProperties === 'object') {
    return effectWrap(object(schema, rootName, isEffect, options), schema)
  }
  // Keywords that read an object's keys, with no `type`, hold only when the value is one.
  if (isUntypedObjectCheck(schema)) {
    const filters = untypedObjectChecks(schema).map(
      (check) =>
        `Schema.makeFilter((input)=>typeof input!=='object'||input===null||globalThis.Array.isArray(input)||Schema.is(${effect(check.schema, rootName, isEffect, options)})(input)${effectErrorPart(check.message)})`,
    )
    return effectWrap(`Schema.Unknown.check(${filters.join(',')})`, schema)
  }

  // Keywords of one type, with no `type`, hold only when the value has that type (#465).
  const untyped = untypedChecks(schema)
  if (untyped.length > 0) {
    const test = untyped
      .map(
        (check) =>
          `(${untypedGuard(check.kind, 'input')}||Schema.is(${effect(check.schema, rootName, isEffect, options)})(input))`,
      )
      .join('&&')
    return effectWrap(
      `Schema.Unknown.check(Schema.makeFilter((input)=>${test}${effectErrorPart(schema['x-error-message'])}))`,
      schema,
    )
  }

  return effectWrap('Schema.Unknown', schema)
}
