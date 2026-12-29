import {
  DEFAULT_ROOT_NAME,
  DEFINITION_REF_PREFIXES,
  INTEGER_TEXT_PATTERN,
  INTEGER_WIRE_PATTERN,
  NUMBER_RANGES,
  NUMBER_WIRE_PATTERN,
  STRINGBOOL_TRUTHY_PATTERN,
} from '../../../constants/index.js'
import {
  hasCombinator,
  hasNumericKeyword,
  hasStringKeyword,
  isDeepLocalPointer,
  isDefaultOnlyMember,
  isFalseSchema,
  isNullable,
  isNullTypeMember,
  isRootRef,
  isShapelessMember,
  isRecord,
  isStringWireLocation,
  isUntypedObjectCheck,
  isSchemaNode,
} from '../../../guard/index.js'
import {
  bigintBounds,
  bigintLiteral,
  bigintWireText,
  isBigintWire,
} from '../../../helper/bigint.js'
import {
  decodePointerToken,
  enumWithoutWrappedNull,
  foldAllOfMembers,
  isKeywordOnlyMember,
  isTypelessMember,
  itemsSchemaOf,
  schemaConstNamer,
  regexSource,
  STRINGBOOL_PATTERN_TEXT,
  typeboxWrap,
  discriminatedMembers,
  untypedObjectSchema,
  tupleShape,
  untypedChecks,
  additionalBesideCombinator,
  conditionalOutsideObject,
  OTHER_TYPES,
  objectBesideCombinator,
  combinatorTakesObjectsOnly,
  evaluatedProperties,
  isEvaluatedKeyInline,
  hasRestrictiveUnevaluated,
  sanitizeSchema,
  readCodeExtension,
  typeBesideUnion,
  typeListUnion,
  arrayElementOf,
  makeOwnKey,
  resolveOpenAPIRef,
  nestedTypeboxOptions,
  fixedWidthBounds,
  typeboxIntersectionMember,
  typeboxDefaultOpt,
  typeboxMetaOpts,
  typeboxRefOpt,
  examplesOf,
  withHeldObjectType,
} from '../../../helper/index.js'
import type { SchemaDefinitions } from '../../../helper/index.js'
import type { TypeboxOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { normalizeTypes, quotedOwnKey, safeDecode } from '../../../utils/index.js'
import { _enum } from './enum.js'
import { integer } from './integer.js'
import { number } from './number.js'
import { object } from './object.js'
import { string } from './string.js'

export function typebox(
  schema: JSONSchema,
  rootName: string = DEFAULT_ROOT_NAME,
  isTypebox = false,
  options?: TypeboxOptions,
): string {
  /**
   * Emits a single-argument TypeBox factory call (`Type.X({opts})`), embedding
   * any meta options from the schema. Returns `Type.X()` when no options.
   */
  function tbPrim(
    name: string,
    source: JSONSchema,
    extraOpts: readonly string[] = [],
    ref?: string,
  ) {
    const opts = [
      ...typeboxRefOpt(ref),
      ...extraOpts,
      ...typeboxMetaOpts(source),
      ...typeboxDefaultOpt(source),
    ]
    return opts.length === 0 ? `${name}()` : `${name}({${opts.join(',')}})`
  }

  /**
   * The `Type.String(...)` input of a string-wire coercion `Codec`. A query/path
   * default is carried here in its string-wire form (`{default:'1'}`), since the
   * Codec decodes from a string. A host `ref` lands on this inner `Type.String`,
   * not on the `Codec(...)` wrapper.
   */
  function wireString(ref?: string, pattern?: string) {
    // The text carries the node's metadata and its custom messages, as the non-wire form does:
    // `x-pattern-message` for the wire pattern, `x-error-message` for any failure.
    const errorMessage = schema['x-error-message']
    const patternMessage = pattern === undefined ? undefined : schema['x-pattern-message']
    const messageOpts =
      typeof patternMessage === 'string' && patternMessage !== ''
        ? [
            `errorMessage:{pattern:${JSON.stringify(patternMessage)}${
              typeof errorMessage === 'string' && errorMessage !== ''
                ? `,_:${JSON.stringify(errorMessage)}`
                : ''
            }}`,
          ]
        : messageOpt(errorMessage === '' ? undefined : errorMessage)
    // The examples are documented as the text the wire carries, as its default is.
    const examples = examplesOf(schema)
    const { example: _example, examples: _examples, ...rest } = schema
    const wireSchema: JSONSchema =
      examples === undefined
        ? rest
        : {
            ...rest,
            examples: examples.map((value) =>
              typeof value === 'number' || typeof value === 'boolean'
                ? isBigintWire(schema)
                  ? bigintWireText(value)
                  : String(value)
                : value,
            ),
          }
    const opts = [
      ...typeboxMetaOpts(wireSchema, ref),
      ...(pattern === undefined ? [] : [`pattern:${pattern}`]),
      ...messageOpts,
      ...typeboxDefaultOpt(schema, true),
    ]
    return opts.length > 0 ? `Type.String({${opts.join(',')}})` : 'Type.String()'
  }

  /**
   * A number-from-text wire: the `Type.String` carries its pattern as a string, the
   * JSON Schema form (a `RegExp` serializes as `{}`), and each numeric bound is a
   * `Type.Refine` on the text read as a number, since the decoded value is not checked.
   * The first check rejects a number that overflows to `Infinity` and an integer outside
   * the safe integer range, where `Number` may round it. A fixed-width `format` (`int32`,
   * `uint32`, `float`, `float32`) adds its range after it. An int64, uint64 or bigint
   * integer is read from its text as a bigint instead.
   */
  function numericWire(kind: 'integer' | 'number', ref?: string) {
    const pattern = kind === 'integer' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN
    return refineWire(wireString(ref, JSON.stringify(pattern.source)), [
      numericRange(kind),
      ...formatRange(kind),
      ...numericBounds(),
    ])
  }

  /**
   * A union with `unevaluatedProperties` beside it. TypeBox reads that keyword on objects and
   * intersections, not on a union. `false` is a refinement that refuses an object key no member
   * evaluates (#381): a key any branch names counts as evaluated, so a valid value is never
   * refused. A schema is put on an intersection around the union, which TypeBox reads through
   * it (#392). `union` as given otherwise.
   */
  function unevaluatedRefine(
    union: string,
    definitions: SchemaDefinitions | undefined,
    emit: (value: JSONSchema) => string,
    isWire: boolean,
  ) {
    const held = schema.unevaluatedProperties
    if (held === undefined || held === true) return union
    // A key a pattern names counts as evaluated, so its value is held to the pattern's schema
    // here (#388): an open object with the patterns, beside members that take other values
    // joined with those values.
    // On the wire the alternatives for other values coerce the text, which would drop the keys
    // an intersection decodes, so the patterns are not held there (#388 review).
    const patterns = isWire ? [] : Object.entries(schema.patternProperties ?? {})
    const members = schema.anyOf ?? schema.oneOf ?? []
    const guard =
      patterns.length === 0
        ? undefined
        : (() => {
            const patternObject = `Type.Object({},{patternProperties:{${patterns
              .map(([pattern, value]) => `${quotedOwnKey(pattern)}:${emit(value)}`)
              .join(',')}}})`
            return combinatorTakesObjectsOnly({ anyOf: members }, definitions)
              ? patternObject
              : `Type.Union([${patternObject},Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown()),Type.BigInt()])`
          })()
    const intersected = guard === undefined ? [union] : [union, guard]
    // A schema is held by TypeBox itself: an intersection reads `unevaluatedProperties` through
    // the union in it, and counts the keys of the members the value meets (#392).
    const patterned = guard === undefined ? union : `Type.Intersect([${intersected.join(',')}])`
    if (held !== false) {
      // An empty schema takes every value, so only the patterns are held.
      return Object.keys(held).length === 0
        ? patterned
        : `Type.Intersect([${intersected.join(',')}],{unevaluatedProperties:${emit(held)}})`
    }
    const evaluated = evaluatedProperties(schema, definitions)
    if (evaluated === undefined) return patterned
    const isEvaluated = isEvaluatedKeyInline(evaluated, 'key')
    const message = [schema['x-unevaluatedProperties-message'], schema['x-error-message']].find(
      (custom) => typeof custom === 'string' && custom !== '',
    )
    return `Type.Refine(${patterned},(value)=>typeof value!=='object'||value===null||globalThis.Array.isArray(value)||globalThis.Object.keys(value).every((key)=>${isEvaluated}),()=>${JSON.stringify(message ?? 'must not have unevaluated properties')})`
  }

  /** Wraps the wire in a `Type.Refine` per check, each with its `x-*-message` or its own. */
  function refineWire(wire: string, checks: readonly NumericBound[]) {
    return checks.reduce(
      (refined, [check, keyword, message]) =>
        `Type.Refine(${refined},(value)=>${check},()=>${JSON.stringify(
          // An empty message is absent, as `wireString` reads it.
          [schema[`x-${keyword}-message`], schema['x-error-message']].find(
            (custom) => typeof custom === 'string' && custom !== '',
          ) ?? message,
        )})`,
      wire,
    )
  }

  /**
   * The checks of a bigint wire on `BigInt(value)`: the range of `int64` / `uint64`, then the
   * schema's bounds and `multipleOf` made integers by `bigintBounds`.
   */
  function bigintChecks(): readonly NumericBound[] {
    const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf } =
      bigintBounds(schema)
    const lowers: bigint[] = []
    const uppers: bigint[] = []
    const bounds: NumericBound[] = []
    if (minimum !== undefined) {
      lowers.push(BigInt(minimum))
      bounds.push(
        exclusiveMinimum === true
          ? [
              `globalThis.BigInt(value)>${bigintLiteral(minimum)}`,
              'exclusiveMinimum',
              `must be > ${BigInt(minimum)}`,
            ]
          : [
              `globalThis.BigInt(value)>=${bigintLiteral(minimum)}`,
              'minimum',
              `must be >= ${BigInt(minimum)}`,
            ],
      )
    }
    if (typeof exclusiveMinimum === 'number') {
      lowers.push(BigInt(exclusiveMinimum))
      bounds.push([
        `globalThis.BigInt(value)>${bigintLiteral(exclusiveMinimum)}`,
        'exclusiveMinimum',
        `must be > ${BigInt(exclusiveMinimum)}`,
      ])
    }
    if (maximum !== undefined) {
      uppers.push(BigInt(maximum))
      bounds.push(
        exclusiveMaximum === true
          ? [
              `globalThis.BigInt(value)<${bigintLiteral(maximum)}`,
              'exclusiveMaximum',
              `must be < ${BigInt(maximum)}`,
            ]
          : [
              `globalThis.BigInt(value)<=${bigintLiteral(maximum)}`,
              'maximum',
              `must be <= ${BigInt(maximum)}`,
            ],
      )
    }
    if (typeof exclusiveMaximum === 'number') {
      uppers.push(BigInt(exclusiveMaximum))
      bounds.push([
        `globalThis.BigInt(value)<${bigintLiteral(exclusiveMaximum)}`,
        'exclusiveMaximum',
        `must be < ${BigInt(exclusiveMaximum)}`,
      ])
    }
    if (multipleOf !== undefined) {
      bounds.push([
        `globalThis.BigInt(value)%${bigintLiteral(multipleOf)}===0n`,
        'multipleOf',
        `must be multiple of ${BigInt(multipleOf)}`,
      ])
    }
    const range =
      schema.format === 'int64' || schema.format === 'uint64'
        ? NUMBER_RANGES[schema.format]
        : undefined
    if (range === undefined) return bounds
    const low = range.minimum.slice(0, -1)
    const high = range.maximum.slice(0, -1)
    return [
      ...(lowers.some((bound) => bound >= BigInt(low))
        ? []
        : [[`globalThis.BigInt(value)>=${range.minimum}`, 'error', `must be >= ${low}`] as const]),
      ...(uppers.some((bound) => bound <= BigInt(high))
        ? []
        : [[`globalThis.BigInt(value)<=${range.maximum}`, 'error', `must be <= ${high}`] as const]),
      ...bounds,
    ]
  }

  type NumericBound = readonly [
    check: string,
    /** The keyword of its `x-<keyword>-message`; `error` is the range check's `x-error-message`. */
    keyword:
      | 'minimum'
      | 'exclusiveMinimum'
      | 'maximum'
      | 'exclusiveMaximum'
      | 'multipleOf'
      | 'error',
    message: string,
  ]

  /** The check that `globalThis.Number(value)` is finite, or a safe integer for an integer wire. */
  function numericRange(kind: 'integer' | 'number'): NumericBound {
    return kind === 'integer'
      ? [
          'globalThis.Number.isSafeInteger(globalThis.Number(value))',
          'error',
          'must be a safe integer',
        ]
      : ['globalThis.Number.isFinite(globalThis.Number(value))', 'error', 'must be a finite number']
  }

  /**
   * The range of a fixed-width `format` on `globalThis.Number(value)`: `int32` / `uint32` on an integer
   * wire, `float` / `float32` on a number wire, with the bounds the other generators' wires
   * check (`float32` is bounded by the double nearest `FLT_MAX`, as `z.float32()` is). A
   * side the schema already bounds as tightly is left to that keyword's check and message.
   * Its messages are the `x-error-message`, since it is the format's range, not a keyword's.
   */
  function formatRange(kind: 'integer' | 'number'): readonly NumericBound[] {
    const { minimum, maximum } = fixedWidthBounds(schema, kind)
    return [
      ...(minimum === undefined
        ? []
        : [[`globalThis.Number(value)>=${minimum}`, 'error', `must be >= ${minimum}`] as const]),
      ...(maximum === undefined
        ? []
        : [[`globalThis.Number(value)<=${maximum}`, 'error', `must be <= ${maximum}`] as const]),
    ]
  }

  /** The checks of the numeric keywords on `globalThis.Number(value)`, with TypeBox's own messages. */
  function numericBounds() {
    const bounds: NumericBound[] = []
    const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf } = schema
    if (minimum !== undefined) {
      bounds.push(
        exclusiveMinimum === true
          ? [`globalThis.Number(value)>${minimum}`, 'exclusiveMinimum', `must be > ${minimum}`]
          : [`globalThis.Number(value)>=${minimum}`, 'minimum', `must be >= ${minimum}`],
      )
    }
    if (typeof exclusiveMinimum === 'number') {
      bounds.push([
        `globalThis.Number(value)>${exclusiveMinimum}`,
        'exclusiveMinimum',
        `must be > ${exclusiveMinimum}`,
      ])
    }
    if (maximum !== undefined) {
      bounds.push(
        exclusiveMaximum === true
          ? [`globalThis.Number(value)<${maximum}`, 'exclusiveMaximum', `must be < ${maximum}`]
          : [`globalThis.Number(value)<=${maximum}`, 'maximum', `must be <= ${maximum}`],
      )
    }
    if (typeof exclusiveMaximum === 'number') {
      bounds.push([
        `globalThis.Number(value)<${exclusiveMaximum}`,
        'exclusiveMaximum',
        `must be < ${exclusiveMaximum}`,
      ])
    }
    if (multipleOf !== undefined) {
      // TypeBox's own `multipleOf` check: an integer passes a divisor of the form 1/n
      // outright, and any other value within its tolerance for binary fractions.
      bounds.push([
        `((number)=>(globalThis.Number.isInteger(number)&&(1/${multipleOf})%1===0)||((remainder)=>globalThis.Math.min(globalThis.Math.abs(remainder),globalThis.Math.abs(remainder-${multipleOf}),globalThis.Math.abs(remainder+${multipleOf}))<1e-10)(number%${multipleOf}))(globalThis.Number(value))`,
        'multipleOf',
        `must be multiple of ${multipleOf}`,
      ])
    }
    return bounds
  }

  /** A keyword-only `allOf` member. TypeBox has no type-guarded check, so the keyword's type carries it. */
  function keywordSchema(member: JSONSchema) {
    if (hasStringKeyword(member) && !hasNumericKeyword(member)) {
      return string({ ...member, type: 'string' })
    }
    if (hasNumericKeyword(member) && !hasStringKeyword(member)) {
      return number({ ...member, type: 'number' })
    }
    return 'Type.Any()'
  }

  /**
   * Emits a two-argument TypeBox factory call (`Type.X(payload, {opts})`),
   * embedding any meta options from the schema. Returns `Type.X(payload)` when
   * no options.
   */
  function tbComp(
    name: string,
    payload: string,
    source: JSONSchema,
    extraOpts: readonly string[] = [],
    ref?: string,
    definitions?: SchemaDefinitions,
  ) {
    const opts = [
      ...typeboxRefOpt(ref),
      ...extraOpts,
      ...typeboxMetaOpts(source),
      ...typeboxDefaultOpt(source, false, definitions),
    ]
    return opts.length === 0 ? `${name}(${payload})` : `${name}(${payload},{${opts.join(',')}})`
  }

  /** A reference to a peer of a `Type.Cyclic` map, reached by name. */
  function byName(name: string, s: JSONSchema) {
    return tbComp('Type.Ref', `'${name}'`, s)
  }

  function messageOpt(msg: unknown) {
    return typeof msg === 'string' ? [`errorMessage:${JSON.stringify(msg)}`] : []
  }

  // `x-codec` is a complete expression of the library that replaces the node, whatever the
  // node is (#610). Read only with `unsafeCodeExtensions`.
  const codec = readCodeExtension(schema, 'x-codec', options)
  if (codec !== undefined) return codec
  // The boolean schema `false` matches no value, wherever it sits (a property, a member). As
  // the root, it carries the `ref` a host registers it under, as every other root does (#682).
  if (isFalseSchema(schema)) {
    const opts = [
      ...typeboxRefOpt(options?.ref),
      ...messageOpt(schema['x-not-message'] ?? schema['x-error-message']),
    ]
    return opts.length === 0 ? 'Type.Never()' : `Type.Never({${opts.join(',')}})`
  }
  const readonly = (v: string) => (options?.readonly ? `Type.Readonly(${v})` : v)
  const hostRef = options?.ref
  const childOptions = nestedTypeboxOptions(options)
  const definitions = options?.definitions

  if (schema.not) {
    const { not: refused, ...withoutNot } = schema
    const base = typebox(withoutNot, rootName, isTypebox, options)
    const isTyped =
      withoutNot.type !== undefined ||
      base !== typeboxWrap(tbPrim('Type.Any', withoutNot, [], hostRef), withoutNot)
    // TypeBox checks a `not` on the value that was sent. A parameter's text is the value of a
    // string alone, so beside any other type the `not` is left out there.
    const isText = isStringWireLocation(options?.paramIn)
    const { paramIn: _wire, ...bodyOptions } = childOptions ?? {}
    // Beside a scalar type, keywords with no type of their own are read as that type's.
    const isScalar =
      ['string', 'number', 'integer'].some((type) => withoutNot.type === type) &&
      !isNullable(withoutNot) &&
      isKeywordOnlyMember(refused)
    const not = typebox(
      isScalar && withoutNot.type !== undefined ? { ...refused, type: withoutNot.type } : refused,
      rootName,
      isTypebox,
      bodyOptions,
    )
    // What is read as any value (an unknown keyword, a `format` with no type) is left out:
    // refusing every value for a keyword no one checks would be worse.
    if (
      (isText && withoutNot.type !== 'string') ||
      /^Type\.(?:Any|Unknown)\((?!\{not:)/u.test(not)
    ) {
      return isTyped
        ? base
        : typeboxWrap(
            tbPrim('Type.Any', schema, messageOpt(schema['x-not-message']), hostRef),
            schema,
          )
    }
    if (!isTyped) {
      return typeboxWrap(
        tbPrim('Type.Any', schema, [`not:${not}`, ...messageOpt(schema['x-not-message'])], hostRef),
        schema,
      )
    }
    // An object stays a `Type.Object`, which `Type.Partial` and the like read.
    const isObject =
      withoutNot.type === 'object' &&
      !hasCombinator(withoutNot) &&
      withoutNot.enum === undefined &&
      withoutNot.const === undefined &&
      !isNullable(withoutNot)
    if (isObject) {
      return readonly(
        typeboxWrap(object(schema, rootName, isTypebox, options), schema, definitions),
      )
    }
    const message = schema['x-not-message']
    const errorMessage =
      message === undefined ? '' : `,errorMessage:{not:${JSON.stringify(message)}}`
    return `Type.Intersect([${base},Type.Unsafe<unknown>({not:${not}${errorMessage}})])`
  }

  // Object keywords beside a combinator hold the keys the node names.
  const isStringWireParam = isStringWireLocation(options?.paramIn) && schema['x-coerce'] !== false
  // On the wire the alternatives for other values coerce the text, so a union beside
  // `unevaluatedProperties` whose members take other values is left unsplit there (#388 review).
  const isWireUnion =
    isStringWireParam &&
    hasRestrictiveUnevaluated(schema) &&
    schema.allOf === undefined &&
    !combinatorTakesObjectsOnly(schema, options.definitions)
  // `additionalProperties` beside a combinator holds the keys the node itself leaves, as
  // the other targets hold it (#308). On the wire, where the other JSON types would each
  // read the text, it is held only when the combinator takes nothing but objects.
  const additional =
    isStringWireParam && !combinatorTakesObjectsOnly(schema, options.definitions)
      ? undefined
      : additionalBesideCombinator(schema, options?.definitions, 'plain')
  if (additional !== undefined) return typebox(additional, rootName, isTypebox, options)
  // A conditional on a node that is not an object: the node and its conditional are the
  // two members of an intersection (`allOf`), which TypeBox checks as JSON Schema reads it.
  // TypeBox has no `not`, so "not an object" is every other type.
  const conditional = conditionalOutsideObject(schema, options, {
    others: OTHER_TYPES.map((type) => ({ type })),
  })
  if (conditional !== undefined) {
    const { rest, condition, consequent, alternative, thenMessage, elseMessage } = conditional
    const branchOptions = nestedTypeboxOptions(options)
    const messages = [
      ...(typeof thenMessage === 'string' && consequent !== undefined
        ? [`then:${JSON.stringify(thenMessage)}`]
        : []),
      ...(typeof elseMessage === 'string' && alternative !== undefined
        ? [`else:${JSON.stringify(elseMessage)}`]
        : []),
    ]
    const keywords = [
      `if:${typebox(condition, rootName, isTypebox, branchOptions)}`,
      ...(consequent === undefined
        ? []
        : [`then:${typebox(consequent, rootName, isTypebox, branchOptions)}`]),
      ...(alternative === undefined
        ? []
        : [`else:${typebox(alternative, rootName, isTypebox, branchOptions)}`]),
      ...(messages.length > 0 ? [`errorMessage:{${messages.join(',')}}`] : []),
    ]
    return `Type.Intersect([${typebox(rest, rootName, isTypebox, options)},Type.Unsafe<unknown>({${keywords.join(',')}})])`
  }
  const split = isWireUnion
    ? undefined
    : objectBesideCombinator(
        withHeldObjectType(schema, options?.definitions),
        options?.definitions,
        true,
      )
  if (split !== undefined) return typebox(split, rootName, isTypebox, options)

  // A name emitted inside `Type.Cyclic($defs, root)` can only be reached by
  // name — the peer `const` it would otherwise reference may be declared later
  // in the same cycle.
  const named = (name: string, s: JSONSchema) =>
    options?.cyclicRefs?.has(name) ? byName(name, s) : name

  if (schema.$ref) {
    // The expression a `$ref` names, bare: the caller wraps it once with what the node
    // itself carries, a `default` or `nullable` beside the `$ref` included.
    const ref = (s: JSONSchema) => {
      // A reference back to the schema being emitted is always a cycle, so it
      // always goes by name — `schemaToTypebox` puts such a schema inside a
      // `Type.Cyclic` map.
      if (isRootRef(s.$ref)) return byName(rootName, s)
      if (typeof s.$ref === 'string' && isDeepLocalPointer(s.$ref)) return 'Type.Unknown()'
      if (options?.openapi && s.$ref) {
        const resolved = resolveOpenAPIRef(s.$ref)
        if (resolved) return resolved === rootName ? byName(resolved, s) : named(resolved, s)
      }
      const toName = schemaConstNamer(options?.openapi, options?.constNames)
      for (const prefix of DEFINITION_REF_PREFIXES) {
        if (s.$ref?.startsWith(prefix)) {
          return named(toName(decodePointerToken(s.$ref.slice(prefix.length))), s)
        }
      }
      if (s.$ref?.startsWith('#')) {
        const refName = safeDecode(s.$ref.slice(1))
        return refName === '' ? named(rootName, s) : named(toName(refName), s)
      }
      if (s.$ref?.includes('#')) return 'Type.Unknown()'
      if (s.$ref?.startsWith('http')) {
        const last = s.$ref.split('/').at(-1)
        if (last) return last.replace(/\.json$/, '')
      }
      return 'Type.Any()'
    }
    // A `default` beside a `$ref` rides on a one-member intersection: the referenced
    // schema is shared, so its own options cannot carry it. So does what documents the node,
    // its `description` among it (#639), unless the reference is a `Type.Ref`, which takes
    // the node's options itself.
    const withOwnOptions = (s: JSONSchema) => {
      const target = ref(s)
      const opts = [
        ...typeboxDefaultOpt(s, false, definitions),
        ...(target.startsWith('Type.Ref(') ? [] : typeboxMetaOpts(s)),
      ]
      const inner = opts.length === 0 ? target : `Type.Intersect([${target}],{${opts.join(',')}})`
      return typeboxWrap(inner, s, definitions)
    }
    const items = itemsSchemaOf(schema.items)
    if (schema.type === 'array' && items?.$ref) {
      // The array beside the `$ref` applies with it: read as `sanitizeSchema` writes it, an
      // `allOf` of the reference and the array, so the node keeps its default, its wrappers
      // and, on the string wire, the read of a parameter sent once (#432). A document
      // reaches a generator in that form already (#466); this is a node handed over as is.
      return typebox(sanitizeSchema(schema), rootName, isTypebox, options)
    }
    return withOwnOptions(schema)
  }

  // A type beside a union applies with it: the two are the members of an `allOf` (#622).
  // On the string wire the node is read as it is written (see `typeBesideUnion`). Each member
  // checks the text through its codec, and no step sees the value the union reads from it, so
  // the keywords beside the union are not checked there (#845), as a `not` beside it is not.
  const typed = isStringWireLocation(options?.paramIn)
    ? undefined
    : typeBesideUnion(schema, options?.definitions)
  if (typed !== undefined) return typebox(typed, rootName, isTypebox, options)

  if (schema.oneOf) {
    if (schema.oneOf.length === 0) {
      return typeboxWrap(tbPrim('Type.Any', schema, [], hostRef), schema)
    }
    // A referenced member is held to the discriminator values that select it, so members
    // that overlap (subtypes of one base) do not both match.
    const discriminated = discriminatedMembers(schema, schema.oneOf, options?.definitions)
    const schemas = schema.oneOf.map((s, i) => {
      const member = typebox(s, rootName, isTypebox, childOptions)
      const values = discriminated?.members[i]?.values
      if (discriminated === undefined || values === undefined) return member
      const literals = values.map((value) => `Type.Literal(${JSON.stringify(value)})`)
      const literal = literals.length === 1 ? literals[0] : `Type.Union([${literals.join(',')}])`
      return `Type.Intersect([${member},Type.Object({${makeOwnKey(discriminated.propertyName)}:${literal}})])`
    })
    return typeboxWrap(
      unevaluatedRefine(
        tbComp(
          'Type.Union',
          `[${schemas.join(',')}]`,
          schema,
          messageOpt(schema['x-oneOf-message'] ?? schema['x-error-message']),
          hostRef,
          definitions,
        ),
        definitions,
        (value) => typebox(value, rootName, isTypebox, childOptions),
        isStringWireParam,
      ),
      schema,
      definitions,
    )
  }

  if (schema.anyOf) {
    if (schema.anyOf.length === 0) {
      return typeboxWrap(tbPrim('Type.Any', schema, [], hostRef), schema)
    }
    const schemas = schema.anyOf.map((s) => typebox(s, rootName, isTypebox, childOptions))
    const anyOfMessage =
      schema['x-implication-message'] ?? schema['x-anyOf-message'] ?? schema['x-error-message']
    return typeboxWrap(
      unevaluatedRefine(
        tbComp(
          'Type.Union',
          `[${schemas.join(',')}]`,
          schema,
          messageOpt(anyOfMessage),
          hostRef,
          definitions,
        ),
        definitions,
        (value) => typebox(value, rootName, isTypebox, childOptions),
        isStringWireParam,
      ),
      schema,
      definitions,
    )
  }

  if (schema.allOf) {
    if (schema.allOf.length === 0) {
      return typeboxWrap(tbPrim('Type.Any', schema, [], hostRef), schema)
    }
    const nullable = isNullable(schema) || schema.allOf.some(isNullTypeMember)
    const defaultValue = schema.allOf.find(isDefaultOnlyMember)?.default
    const unevaluated = schema.unevaluatedProperties
    // TypeBox evaluates `unevaluatedProperties` against the intersection's members only, so
    // the keys the node's own `properties` name join it as a member of their own (#321).
    // Only beside a member that takes objects alone, as the member refuses any other value;
    // a key with no schema of its own is `Type.Unknown()`, which leaves its static type as
    // the other members give it.
    const { properties } = schema
    const ownProperties =
      properties !== undefined &&
      hasRestrictiveUnevaluated(schema) &&
      combinatorTakesObjectsOnly({ allOf: schema.allOf }, definitions)
        ? [
            `Type.Object({${Object.entries(properties)
              .map(([key, value]) => {
                const isEmpty = isRecord(value) && Object.keys(value).length === 0
                const inner = isEmpty
                  ? 'Type.Unknown()'
                  : typebox(value, rootName, isTypebox, childOptions)
                return `${makeOwnKey(key)}:Type.Optional(${inner})`
              })
              .join(',')}})`,
          ]
        : []
    const folded = foldAllOfMembers(
      schema.allOf.filter((s) => !isShapelessMember(s)),
      isStringWireParam,
    )
    // Off the wire a keyword-only member is read as any untyped node is: its keywords hold a
    // value of their type and let any other through, so a union beside it keeps its other
    // members. On the wire the value is text, and the keyword says its type.
    const isWireKeyword = (s: JSONSchema) => isKeywordOnlyMember(s) && isStringWireParam
    const schemas = [
      ...folded.map((s) =>
        isWireKeyword(s) ? keywordSchema(s) : typebox(s, rootName, isTypebox, childOptions),
      ),
      ...ownProperties,
    ]
    // A member that says nothing of the value's type is typed `unknown`, so the intersection
    // keeps the type of the others; with no other, it keeps its own (#847).
    const isTyped =
      ownProperties.length > 0 ||
      folded.some((member) => isWireKeyword(member) || !isTypelessMember(member))
    const intersected = schemas.map((code, index) => {
      const member = folded[index]
      return member === undefined || isWireKeyword(member) || !isTyped
        ? code
        : typeboxIntersectionMember(code, member)
    })
    if (schemas.length === 0) {
      return typeboxWrap(tbPrim('Type.Any', schema, [], hostRef), { ...schema, nullable })
    }
    // TypeBox evaluates `patternProperties` and `unevaluatedProperties` across the
    // intersection itself.
    const patternOpt =
      schema.patternProperties === undefined
        ? []
        : [
            `patternProperties:{${Object.entries(schema.patternProperties)
              .map(
                ([pattern, propSchema]) =>
                  `${quotedOwnKey(pattern)}:${typebox(propSchema, rootName, isTypebox, childOptions)}`,
              )
              .join(',')}}`,
          ]
    const unevaluatedOpt = [
      ...patternOpt,
      ...(unevaluated === false
        ? ['unevaluatedProperties:false']
        : // oxlint-disable-next-line typescript/no-unnecessary-condition -- the document is parsed JSON, never checked against the type: a null can sit where the type says a schema
          typeof unevaluated === 'object' && unevaluated !== null
          ? [`unevaluatedProperties:${typebox(unevaluated, rootName, isTypebox, childOptions)}`]
          : []),
    ]
    // A `default` beside `allOf`, or in a default-only member, is checked against the
    // members and carried on the `Type.Intersect`: TypeBox v1's `Type.Optional` takes no
    // default of its own. A one-member intersection is the member itself only when it carries
    // no option: the member may be a shared schema, as `allOf: [{ $ref }]` beside a
    // `description` is (#639).
    const { default: ownDefault, ...withoutDefault } = schema
    const withMergedDefault: JSONSchema = {
      ...withoutDefault,
      nullable,
      ...(defaultValue !== undefined
        ? { default: defaultValue }
        : ownDefault !== undefined && { default: ownDefault }),
    }
    const defaultOpt = typeboxDefaultOpt(withMergedDefault, false, definitions)
    const intersectionOpts = [
      ...messageOpt(schema['x-allOf-message']),
      ...unevaluatedOpt,
      ...defaultOpt,
    ]
    const baseResult =
      schemas.length === 1 &&
      schemas[0] !== undefined &&
      intersectionOpts.length === 0 &&
      typeboxMetaOpts(withoutDefault).length === 0
        ? schemas[0]
        : tbComp(
            'Type.Intersect',
            `[${(schemas.length > 1 ? intersected : schemas).join(',')}]`,
            withoutDefault,
            intersectionOpts,
            hostRef,
          )
    return typeboxWrap(baseResult, withMergedDefault, definitions)
  }

  if (schema.const !== undefined) {
    // v3.0: x-const-message overrides x-error-message for literal mismatch.
    const constMessage = schema['x-const-message'] ?? schema['x-error-message']
    // `TLiteralValue` is scalar-only and excludes null: a null const becomes `Type.Null()`,
    // and an array or an object is the keyword itself, which TypeBox compares by content (#742).
    if (schema.const === null) {
      return typeboxWrap(tbPrim('Type.Null', schema, messageOpt(constMessage), hostRef), schema)
    }
    if (typeof schema.const === 'object') {
      const value = JSON.stringify(schema.const)
      return typeboxWrap(
        tbPrim(
          `Type.Unsafe<${value}>`,
          schema,
          [`const:${value}`, ...messageOpt(constMessage)],
          hostRef,
        ),
        schema,
      )
    }
    return typeboxWrap(
      tbComp(
        'Type.Literal',
        JSON.stringify(schema.const),
        schema,
        messageOpt(constMessage),
        hostRef,
      ),
      schema,
    )
  }
  if (schema.enum) return typeboxWrap(_enum(enumWithoutWrappedNull(schema), hostRef), schema)
  if (schema.properties) {
    return readonly(typeboxWrap(object(schema, rootName, isTypebox, options), schema, definitions))
  }

  // Every branch below writes one type, so a list of them is the union of its types (#760).
  const listed = typeListUnion(schema)
  if (isSchemaNode(listed)) return typebox(listed, rootName, isTypebox, options)

  const types = normalizeTypes(schema.type)
  if (types.includes('string')) return typeboxWrap(string(schema, hostRef), schema)
  if (types.includes('number')) {
    if (isStringWireParam) {
      const wire = numericWire('number', hostRef)
      return typeboxWrap(
        `Codec(${wire}).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))`,
        schema,
        undefined,
        { stringWire: true },
      )
    }
    return typeboxWrap(number(schema, hostRef), schema)
  }
  if (types.includes('integer')) {
    if (isStringWireParam && isBigintWire(schema)) {
      // A bigint-from-text wire for an `int64`, `uint64` or `bigint` integer, which the other
      // generators decode with `BigInt`: the text is a sign and digits, and each check is a
      // `Type.Refine` on `BigInt(value)`, so no digit is lost. `int64` / `uint64` add the
      // format's range, a side the schema bounds as tightly left to that keyword's check.
      const wire = refineWire(
        wireString(hostRef, JSON.stringify(INTEGER_TEXT_PATTERN.source)),
        bigintChecks(),
      )
      return typeboxWrap(
        `Codec(${wire}).Decode((value)=>globalThis.BigInt(value)).Encode((value)=>globalThis.String(value))`,
        schema,
        undefined,
        { stringWire: true },
      )
    }
    if (isStringWireParam) {
      const wire = numericWire('integer', hostRef)
      return typeboxWrap(
        `Codec(${wire}).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))`,
        schema,
        undefined,
        { stringWire: true },
      )
    }
    return typeboxWrap(integer(schema, hostRef), schema)
  }
  if (types.includes('boolean')) {
    if (isStringWireParam) {
      const wire = wireString(hostRef, JSON.stringify(STRINGBOOL_PATTERN_TEXT))
      return typeboxWrap(
        `Codec(${wire}).Decode((value)=>${regexSource(STRINGBOOL_TRUTHY_PATTERN)}.test(value)).Encode((value)=>value?'true':'false')`,
        schema,
        undefined,
        { stringWire: true },
      )
    }
    return typeboxWrap(tbPrim('Type.Boolean', schema, [], hostRef), schema)
  }

  if (types.includes('array')) {
    // TypeBox checks these keywords as JSON Schema reads them, and on the value that was sent: a
    // parameter's elements are text there, which a `contains` on the value read never meets.
    const { contains, minContains, maxContains } = schema
    const containsOpts =
      contains === undefined || isStringWireParam
        ? []
        : [
            `contains:${typebox(contains, rootName, isTypebox, childOptions)}`,
            ...(minContains === undefined ? [] : [`minContains:${minContains}`]),
            ...(maxContains === undefined ? [] : [`maxContains:${maxContains}`]),
          ]
    if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) {
      const items = schema.prefixItems.map((s) => typebox(s, rootName, isTypebox, childOptions))
      const prefixItemsMessage = schema['x-prefixItems-message']
      const tupleOpts = prefixItemsMessage
        ? [
            `errorMessage:{prefixItems:${JSON.stringify(prefixItemsMessage)},items:${JSON.stringify(prefixItemsMessage)}}`,
          ]
        : []
      // `Type.Tuple` is an array of exactly its positions. Any other shape (a position
      // that may be left out, elements after the prefix) is an array with the `prefixItems`
      // keyword, which TypeBox checks as JSON Schema reads it; its elements are typed as
      // the rest is (#328).
      const shape = tupleShape(schema)
      const isExact =
        shape.required === shape.prefix.length &&
        shape.rest === 'closed' &&
        shape.min === undefined &&
        shape.max === undefined
      if (!isExact) {
        const rest =
          shape.rest === 'closed'
            ? 'Type.Never()'
            : shape.rest === 'open'
              ? 'Type.Unknown()'
              : typebox(shape.rest, rootName, isTypebox, childOptions)
        const prefixOpts = [
          `prefixItems:[${items.join(',')}]`,
          ...(typeof schema.minItems === 'number' ? [`minItems:${schema.minItems}`] : []),
          ...(typeof schema.maxItems === 'number' ? [`maxItems:${schema.maxItems}`] : []),
          ...containsOpts,
          ...tupleOpts,
        ]
        return readonly(
          typeboxWrap(
            tbComp('Type.Array', rest, schema, prefixOpts, hostRef, definitions),
            schema,
            definitions,
          ),
        )
      }
      return readonly(
        typeboxWrap(
          tbComp(
            'Type.Tuple',
            `[${items.join(',')}]`,
            schema,
            [...containsOpts, ...tupleOpts],
            hostRef,
            definitions,
          ),
          schema,
          definitions,
        ),
      )
    }
    // `items`, or the `unevaluatedItems` that holds the elements without it (#640).
    const element = arrayElementOf(schema)
    const items =
      element.schema === false
        ? 'Type.Never()'
        : element.schema === undefined
          ? 'Type.Any()'
          : typebox(element.schema, rootName, isTypebox, childOptions)
    // v3.0: per-keyword array messages aggregated into ajv-errors errorMessage.
    const arrayErrorMessageEntries: string[] = []
    const arrayErrorMessage = schema['x-error-message']
    if (arrayErrorMessage) {
      arrayErrorMessageEntries.push(`type:${JSON.stringify(arrayErrorMessage)}`)
    }
    // A keyword the node has, with no message of its own, reports the node's (#358).
    const arrayLengthMessage = schema['x-length-message']
    const arrayMinItemsMessage =
      schema['x-minItems-message'] ??
      (typeof schema.minItems === 'number' ? (arrayLengthMessage ?? arrayErrorMessage) : undefined)
    if (arrayMinItemsMessage) {
      arrayErrorMessageEntries.push(`minItems:${JSON.stringify(arrayMinItemsMessage)}`)
    }
    const arrayMaxItemsMessage =
      schema['x-maxItems-message'] ??
      (typeof schema.maxItems === 'number' ? (arrayLengthMessage ?? arrayErrorMessage) : undefined)
    if (arrayMaxItemsMessage) {
      arrayErrorMessageEntries.push(`maxItems:${JSON.stringify(arrayMaxItemsMessage)}`)
    }
    const arrayUniqueItemsMessage =
      schema['x-uniqueItems-message'] ??
      (schema.uniqueItems === true ? arrayErrorMessage : undefined)
    if (arrayUniqueItemsMessage) {
      arrayErrorMessageEntries.push(`uniqueItems:${JSON.stringify(arrayUniqueItemsMessage)}`)
    }
    const arrayContainsMessage = schema['x-contains-message']
    if (arrayContainsMessage) {
      arrayErrorMessageEntries.push(`contains:${JSON.stringify(arrayContainsMessage)}`)
    }
    const arrayMinContainsMessage = schema['x-minContains-message']
    if (arrayMinContainsMessage) {
      arrayErrorMessageEntries.push(`minContains:${JSON.stringify(arrayMinContainsMessage)}`)
    }
    const arrayMaxContainsMessage = schema['x-maxContains-message']
    if (arrayMaxContainsMessage) {
      arrayErrorMessageEntries.push(`maxContains:${JSON.stringify(arrayMaxContainsMessage)}`)
    }
    // The element check is `items`, whichever keyword it comes from (#640).
    const arrayItemsMessage = element.message
    if (arrayItemsMessage) {
      arrayErrorMessageEntries.push(`items:${JSON.stringify(arrayItemsMessage)}`)
    }
    const arrayUnevaluatedItemsMessage = schema['x-unevaluatedItems-message']
    if (arrayUnevaluatedItemsMessage) {
      arrayErrorMessageEntries.push(
        `unevaluatedItems:${JSON.stringify(arrayUnevaluatedItemsMessage)}`,
      )
    }
    const arrayOpts = [
      typeof schema.minItems === 'number' ? `minItems:${schema.minItems}` : undefined,
      typeof schema.maxItems === 'number' ? `maxItems:${schema.maxItems}` : undefined,
      schema.uniqueItems === true ? `uniqueItems:true` : undefined,
      ...containsOpts,
      arrayErrorMessageEntries.length > 0
        ? `errorMessage:{${arrayErrorMessageEntries.join(',')}}`
        : undefined,
    ].filter((v) => v !== undefined)
    return readonly(
      typeboxWrap(
        tbComp('Type.Array', items, schema, arrayOpts, hostRef, definitions),
        schema,
        definitions,
      ),
    )
  }

  if (types.includes('object')) {
    return readonly(typeboxWrap(object(schema, rootName, isTypebox, options), schema, definitions))
  }
  if (types.includes('date')) {
    // TypeBox v1 dropped `Type.Date()` — it models JSON Schema only, and
    // `Date` has no JSON Schema type. The portable equivalent is a `Codec`
    // over an ISO string, which is also what the query/path wire form uses.
    const wire = wireString(hostRef)
    return typeboxWrap(
      `Codec(${wire}).Decode((value)=>new globalThis.Date(value)).Encode((value)=>value.toISOString())`,
      schema,
    )
  }
  if (types.length === 1 && types[0] === 'null') {
    return typeboxWrap(tbPrim('Type.Null', schema, [], hostRef), schema, undefined, {
      nullSchema: true,
    })
  }

  // An `allOf` member that is only `additionalProperties` still constrains every value.
  if (typeof schema.additionalProperties === 'object') {
    return readonly(typeboxWrap(object(schema, rootName, isTypebox, options), schema, definitions))
  }

  // Keywords that read an object's keys, with no `type`, hold only when the value is one:
  // the object they describe, or any value that is not an object. `any`, as `Type.Any()`
  // typed the node before.
  if (isUntypedObjectCheck(schema)) {
    const objectSchema = typebox(untypedObjectSchema(schema), rootName, isTypebox, childOptions)
    // The keywords of a string, a number or a list beside those of an object (#737).
    const held = new Map(
      untypedChecks(schema).map((check) => [
        check.kind,
        typebox(check.schema, rootName, isTypebox, childOptions),
      ]),
    )
    const nonObjects = [
      held.get('string') ?? 'Type.String()',
      held.get('number') ?? 'Type.Number()',
      'Type.Boolean()',
      'Type.Null()',
      held.get('array') ?? 'Type.Array(Type.Unknown())',
    ].join(',')
    const opts = [
      ...typeboxRefOpt(hostRef),
      ...typeboxMetaOpts(schema),
      ...typeboxDefaultOpt(schema, false, definitions),
      // The node's message, for a key keyword the object branch breaks.
      ...messageOpt(schema['x-error-message']),
    ]
    const union = `Type.Union([${objectSchema},${nonObjects}]${opts.length > 0 ? `,{${opts.join(',')}}` : ''})`
    return typeboxWrap(`Type.Unsafe<any>(${union})`, schema, definitions)
  }
  // Keywords of one type, with no `type`, hold only when the value has that type (#465).
  // TypeBox has no guarded check, so the node is the union of each such type as its keywords
  // hold it and every other type as it is.
  const untyped = untypedChecks(schema)
  if (untyped.length > 0) {
    const held = new Map(
      untyped.map((check) => [
        check.kind,
        typebox(check.schema, rootName, isTypebox, childOptions),
      ]),
    )
    const members = [
      held.get('array') ?? 'Type.Array(Type.Unknown())',
      held.get('string') ?? 'Type.String()',
      held.get('number') ?? 'Type.Number()',
      'Type.Boolean()',
      'Type.Null()',
      'Type.Object({})',
    ]
    const opts = [
      ...typeboxRefOpt(hostRef),
      ...typeboxMetaOpts(schema),
      ...typeboxDefaultOpt(schema, false, definitions),
      ...messageOpt(schema['x-error-message']),
    ]
    const union = `Type.Union([${members.join(',')}]${opts.length > 0 ? `,{${opts.join(',')}}` : ''})`
    return typeboxWrap(`Type.Unsafe<any>(${union})`, schema, definitions)
  }

  return typeboxWrap(tbPrim('Type.Any', schema, [], hostRef), schema)
}
