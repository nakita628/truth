import { PARAM_STYLES, UNSAFE_GENERATED_MARKER } from 'schema-truth'
import type { GenerateOptions, ParamIn, ParamStyle } from 'schema-truth'
import { schemaToArktype } from 'schema-truth/arktype'
import { schemaToEffect } from 'schema-truth/effect'
import { schemaToTypebox } from 'schema-truth/typebox'
import { schemaToValibot } from 'schema-truth/valibot'
import { schemaToZod } from 'schema-truth/zod'

import type { Schema } from '../openapi/index.js'

/**
 * Where a value arrives as text (an OpenAPI parameter location, or `formData` for a field of
 * a form body) and a Parameter Object's `style` (how its text is split into an array or an
 * object): schema-truth's own, as it is what reads them.
 *
 * @see https://spec.openapis.org/oas/v3.2.0.html#style-values
 */
export type { ParamIn, ParamStyle } from 'schema-truth'

/** Narrow a Parameter Object's free-form `style` to one schema-truth reads. */
export function isParamStyle(style: string): style is ParamStyle {
  return PARAM_STYLES.some((known) => known === style)
}

export type SchemaLib = 'zod' | 'valibot' | 'arktype' | 'effect' | 'typebox'

/**
 * Which `schema:` slot a host `wrapSchema` hook is looking at. The second
 * argument is optional so an existing one-argument hook keeps compiling.
 */
export type SchemaSlot =
  | 'response-content'
  | 'request-content'
  | 'header'
  | 'parameter'
  | 'media-type'

/**
 * Optional third argument to `toExpression`. TypeBox puts `ref` in builder options. `style`,
 * `explode` and `allowEmptyValue` are the parameter's own and apply with a `paramIn`; Zod,
 * Valibot, Effect and Arktype read them, TypeBox ignores them.
 */
export type ToExpressionOptions = {
  readonly ref?: string
  readonly style?: ParamStyle
  readonly explode?: boolean
  readonly allowEmptyValue?: boolean
  /**
   * The media type of a parameter given by `content` instead of `schema`: with a JSON media
   * type, schema-truth parses the parameter's text as JSON before checking it.
   */
  readonly contentType?: string
  /**
   * The serialization of each named property of an object emitted with a `paramIn`, as a host
   * that gathers the parameters of one location into one object reads them: a property's own
   * `style` / `explode` / `allowEmptyValue`, or the `contentType` of a parameter given by
   * `content`. Read where `style` is.
   */
  readonly properties?: {
    readonly [name: string]: {
      readonly style?: ParamStyle
      readonly explode?: boolean
      readonly allowEmptyValue?: boolean
      readonly contentType?: string
    }
  }
  /**
   * The schemas the `$ref`s in the schema name, by the name each reference is written with.
   * schema-truth reads a value written beside a `$ref` (a `default`) against them.
   */
  readonly definitions?: { readonly [name: string]: { readonly [k: string]: unknown } }
}

/**
 * Flags `renderImport` uses when the schemas builder needs more than the
 * library's default line — Arktype `scope` for a `$ref` cycle, TypeBox
 * `Static` when type aliases are exported.
 */
export type RenderImportOptions = {
  readonly cyclic?: boolean
  readonly exportTypes?: boolean
  /**
   * The code the import line serves. Effect spreads its schema API over several modules
   * (`Effect.succeed` for a decoding default, `SchemaTransformation` for an int64 decode),
   * so its adapter imports each module this code names. Arktype reads it to leave out a
   * `type` import the file never calls, and returns `''` when the file needs no import at
   * all; the other libraries ignore it.
   */
  readonly code?: string
}

/**
 * An expression and the comment lines schema-truth wrote above its declaration, such as
 * TypeBox's marker for a `not` it cannot enforce. A declaration builder writes them above
 * `export const`; an inline `schema:` slot has nowhere to put them.
 */
export type ExpressionParts = {
  readonly expression: string
  readonly comments: readonly string[]
}

/**
 * How this library's inferred object type differs from a Zod-shaped
 * `prop?: T` literal, so the TS7022 helper matches `cyclicAnnotation` under
 * `exactOptionalPropertyTypes`. Omitted properties keep the Zod form.
 */
export type CyclicTypeStyle = {
  readonly optionalUndefined?: boolean
  readonly readonlyArrays?: boolean
}

/**
 * The minimal surface the component generators consume from a validator
 * adapter. Each library's full adapter (carrying `toNamedExport`,
 * `annotateCyclic`, `objectField`, … for schema/contract generation) is a
 * structural supertype, so it can be passed wherever a `ComponentAdapter` is
 * required without a cast.
 *
 * `wrapSchema` is an optional host hook applied to every `schema:` slot
 * expression (inline and `$ref` alike). The second argument is the slot so a
 * host can wrap response content and leave header schemas plain. Omitting the
 * hook leaves the expression untouched (identity), so the shared library stays
 * framework-agnostic.
 *
 * `withRef` is the library-specific outer wrap for a component name
 * (`.meta({ref})`, `v.metadata`, `.configure({ref})`, `.annotate({identifier})`).
 * TypeBox has no post-construction wrap: pass `ref` to `toExpression` instead.
 *
 * Cycle handling lives next to each library: `wrapLazy` re-wraps a `$ref`
 * inside a strongly connected component (Zod, Valibot, Effect);
 * `cyclicAnnotation` is the TS7022 annotation on that declaration;
 * `cyclicTypeStyle` is the helper type that annotation names;
 * `renderCyclic` post-processes the `$defs` container TypeBox and Arktype
 * need (`Type.Cyclic` is already the expression; Arktype extracts `scope`).
 */
export type ComponentAdapter = {
  readonly renderImport: (options?: RenderImportOptions) => string
  /** A boolean is a schema too (OpenAPI 3.1): `true` takes any value, and `false` none. */
  readonly toExpression: (
    schema: Schema | boolean,
    paramIn?: ParamIn,
    options?: ToExpressionOptions,
  ) => string
  /**
   * `toExpression` with the comment lines schema-truth emits above the declaration. Every
   * adapter `makeAdapter` returns has it; a host adapter without it gets no comments.
   */
  readonly toExpressionParts?: (
    schema: Schema | boolean,
    paramIn?: ParamIn,
    options?: ToExpressionOptions,
  ) => ExpressionParts
  /** `export type <typeName>=…`: the type the `const` named `constName` infers. */
  readonly renderTypeInfer: (constName: string, typeName: string) => string
  readonly wrapSchema?: (expr: string, slot?: SchemaSlot) => string
  readonly withRef?: (expr: string, ref: string) => string
  readonly wrapLazy?: (varName: string) => string
  readonly cyclicAnnotation?: (typeName: string, inputTypeName?: string) => string
  /** The input type of a referenced schema, for adapters whose cyclic annotation names both sides. */
  readonly cyclicInputInfer?: (varName: string) => string
  readonly cyclicTypeStyle?: CyclicTypeStyle
  readonly renderCyclic?: (
    varName: string,
    containerExpr: string,
    externals: readonly string[],
  ) => string
  /**
   * The container of a cycle with every member exported, when the members of one module
   * can select theirs from a shared one (`Container.Member`). `undefined` when the
   * container has no such form.
   */
  readonly renderCyclicContainer?: (
    containerExpr: string,
    externals: readonly string[],
  ) => string | undefined
  readonly reservedTypeNames?: readonly string[]
  /**
   * The library reads `contentType` (a header or parameter given by `content`): with a JSON
   * media type it parses the text before the check. Without it, such a header or parameter
   * gets no declaration, since one would check the raw text against the schema.
   */
  readonly readsContentType?: boolean
}

/** A generated identifier (`TagSchema`) is already a registered name — do not wrap it. */
function isBareIdent(expr: string) {
  return /^[A-Za-z_$][\w$]*$/u.test(expr)
}

/** What a host chooses once for every schema an adapter emits. */
export type AdapterOptions = {
  /**
   * Read the code extensions of schema-truth (`x-transform`, `x-codec`, `x-pipe`,
   * `x-preprocess`, `x-refine`, ...): their text is written into the generated code as it
   * stands. On unless the host passes `false`, which leaves them out as schema-truth does by
   * default: a host that does not take code from the documents it reads, such as one that
   * reads them from outside its trust boundary, turns them off here.
   */
  readonly unsafeCodeExtensions?: boolean
}

/**
 * An adapter's `toExpression` and `toExpressionParts` over one `schemaTo<Lib>`, read from the
 * module it writes. Every adapter asks the same of it: no type export; the OpenAPI keywords; the
 * code extensions, unless the host turned them off; and the wire options of the slot, without
 * an `undefined` member. `ref` is handed over apart, for the one library that takes it.
 *
 * `lazy` matches the wrapper the library puts around a reference (`z.lazy(() => XSchema)`),
 * which is taken off: the schemas builder wraps the references of a cycle itself, and no
 * other.
 */
function expressionMethods(
  // `Schema` is not assignable to schema-truth's `JSONSchema` (the literal unions of
  // `x-emailPattern` differ), so the generator is taken as one that reads any JSON object.
  generate: (
    schema: { readonly [k: string]: unknown },
    options: GenerateOptions,
    ref: string | undefined,
  ) => string,
  adapterOptions: AdapterOptions | undefined,
  lazy?: RegExp,
) {
  function toExpressionParts(
    schema: Schema | boolean,
    paramIn?: ParamIn,
    options?: ToExpressionOptions,
  ) {
    // schema-truth takes an object as the root, so a boolean is handed over as the object that
    // says the same (JSON Schema §4.3.2).
    const node = schema === true ? {} : schema === false ? { not: {} } : schema
    const module = generate(
      node,
      {
        exportType: false,
        openapi: true,
        readonly: false,
        unsafeCodeExtensions: adapterOptions?.unsafeCodeExtensions !== false,
        ...(paramIn && { paramIn }),
        ...(options?.style !== undefined && { style: options.style }),
        ...(options?.explode !== undefined && { explode: options.explode }),
        ...(options?.allowEmptyValue !== undefined && { allowEmptyValue: options.allowEmptyValue }),
        ...(options?.contentType !== undefined && { contentType: options.contentType }),
        ...(options?.properties !== undefined && { properties: options.properties }),
        ...(options?.definitions !== undefined && { definitions: options.definitions }),
      },
      options?.ref,
    )
    // The module is its comment lines, its import line, then what it declares. oas-truth
    // writes an import line of its own, so it reads what is above that line and what is below.
    const lines = module.split('\n')
    const importLine = lines.findIndex((line) => line.startsWith('import '))
    const body = lines
      .slice(importLine + 1)
      .join('\n')
      .trim()
    // A module that declares its root alone is the root's expression. One that declares more
    // is all of it, as no one expression holds those declarations: the `$defs` document of a
    // cycle, which the schemas builder reads as the container of its members. An expression
    // loses the `;` or the line break a code extension ended its text with: a builder writes
    // more after it.
    const root = /^export const [\w$]+ = /u.exec(body)?.[0]
    const code = root === undefined ? body : body.slice(root.length).replace(/;?\s*$/u, '')
    return {
      expression: lazy === undefined ? code : code.replaceAll(lazy, '$1'),
      // The marker of the code extensions says nothing here, as oas-truth reads them unless
      // the host turned them off: it is left out.
      comments: lines
        .slice(0, importLine)
        .filter((line) => line !== '' && line !== UNSAFE_GENERATED_MARKER),
    }
  }
  return {
    toExpressionParts,
    toExpression: (schema: Schema | boolean, paramIn?: ParamIn, options?: ToExpressionOptions) =>
      toExpressionParts(schema, paramIn, options).expression,
  }
}

/** One factory per library; the mapped type makes a missing library a compile error. */
const ADAPTERS: {
  readonly [K in SchemaLib]: (options?: AdapterOptions) => ComponentAdapter
} = {
  zod: makeZodAdapter,
  valibot: makeValibotAdapter,
  arktype: makeArktypeAdapter,
  typebox: makeTypeboxAdapter,
  effect: makeEffectAdapter,
}

/**
 * The adapter of `lib`. It reads the code extensions of schema-truth (`x-transform`,
 * `x-codec`, `x-pipe`, `x-preprocess`, `x-refine`, ...) in every schema it emits: their text
 * is written into the generated code as it stands, so the document has to be one the host
 * trusts, or the host leaves them out with `{ unsafeCodeExtensions: false }`. `options` hold
 * for every schema it emits, through `toExpression`, `toExpressionParts` and
 * `makeSchemaDeclarations` alike.
 */
export function makeAdapter(lib: SchemaLib, options?: AdapterOptions) {
  return ADAPTERS[lib](options)
}

/**
 * Arktype's `$defs` document is `const types = scope({...}).export()` and a selected member.
 * This is that scope as one expression, with the references that leave the cycle aliased into
 * it, and `selection` read from what it exports: `.Member`, or nothing for the whole export.
 * `undefined` when `containerExpr` holds no scope.
 */
function arktypeScope(containerExpr: string, externals: readonly string[], selection: string) {
  const aliases = externals.map((ref) => `${ref}:${ref}`)
  // A scope its own entries reach through `$.type` (a wrapper inside the scope, #102) is
  // named `$`, so it is declared in an expression of its own.
  const named = /const \$ = scope\(\{([\s\S]*)\}\)\s*const types = \$\.export\(\)/u.exec(
    containerExpr,
  )?.[1]
  if (named !== undefined) {
    return `(()=>{const $=scope({${[...aliases, named].join(',')}});return $.export()${selection}})()`
  }
  const body = /scope\(\{([\s\S]*)\}\)\.export\(\)/u.exec(containerExpr)?.[1]
  return body === undefined
    ? undefined
    : `scope({${[...aliases, body].join(',')}}).export()${selection}`
}

function makeZodAdapter(adapterOptions?: AdapterOptions): ComponentAdapter {
  return {
    readsContentType: true,
    ...expressionMethods(schemaToZod, adapterOptions, /z\.lazy\(\(\)\s*=>\s*(\w+Schema)\)/gu),
    renderImport() {
      return "import * as z from 'zod'"
    },
    renderTypeInfer(constName, typeName) {
      return `export type ${typeName}=z.infer<typeof ${constName}>`
    },
    wrapLazy(varName) {
      return `z.lazy(() => ${varName})`
    },
    cyclicAnnotation(typeName) {
      return `z.ZodType<${typeName}>`
    },
    withRef(expr, ref) {
      return isBareIdent(expr) ? expr : `${expr}.meta({ref:${JSON.stringify(ref)}})`
    },
  }
}

function makeValibotAdapter(adapterOptions?: AdapterOptions): ComponentAdapter {
  return {
    readsContentType: true,
    ...expressionMethods(schemaToValibot, adapterOptions, /v\.lazy\(\(\)\s*=>\s*(\w+Schema)\)/gu),
    renderImport() {
      return "import * as v from 'valibot'"
    },
    renderTypeInfer(constName, typeName) {
      return `export type ${typeName}=v.InferOutput<typeof ${constName}>`
    },
    wrapLazy(varName) {
      return `v.lazy(() => ${varName})`
    },
    cyclicAnnotation(typeName, inputTypeName) {
      return inputTypeName === undefined
        ? `v.GenericSchema<${typeName}>`
        : `v.GenericSchema<${inputTypeName},${typeName}>`
    },
    cyclicInputInfer(varName) {
      return `v.InferInput<typeof ${varName}>`
    },
    cyclicTypeStyle: { optionalUndefined: true },
    withRef(expr, ref) {
      return isBareIdent(expr) ? expr : `v.pipe(${expr},v.metadata({ref:${JSON.stringify(ref)}}))`
    },
  }
}

function makeArktypeAdapter(adapterOptions?: AdapterOptions): ComponentAdapter {
  return {
    ...expressionMethods(schemaToArktype, adapterOptions),
    renderImport(options) {
      // A file of nothing but `scope({...}).export().Member`, or of a `$ref` alias
      // (`export const FooSchema=BarSchema`), never calls `type`, and an unused import fails
      // `noUnusedLocals` (TS6133). String literals (an enum value such as 'type.created')
      // are no call. A file that calls neither `type` nor `scope` needs no import: `''`.
      const code = options?.code?.replaceAll(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/gu, '""')
      const callsType = code === undefined || /(?<![\w$.])type[(.]/u.test(code)
      if (options?.cyclic !== true) return callsType ? "import { type } from 'arktype'" : ''
      return callsType ? "import { type, scope } from 'arktype'" : "import { scope } from 'arktype'"
    },
    renderTypeInfer(constName, typeName) {
      return `export type ${typeName}=typeof ${constName}.infer`
    },
    // The schemas builder aliases the references that leave the cycle into the scope.
    renderCyclic(varName, containerExpr, externals) {
      return arktypeScope(containerExpr, externals, `.${varName}`) ?? containerExpr
    },
    // The scope with every member exported, for the members of one module to share (#561).
    renderCyclicContainer(containerExpr, externals) {
      return arktypeScope(containerExpr, externals, '')
    },
    reservedTypeNames: ['type', 'scope'],
    readsContentType: true,
    withRef(expr, ref) {
      return isBareIdent(expr) ? expr : `${expr}.configure({ref:${JSON.stringify(ref)}})`
    },
  }
}

function makeTypeboxAdapter(adapterOptions?: AdapterOptions): ComponentAdapter {
  return {
    // TypeBox has no wrap that registers a name afterwards, so `ref` goes to schema-truth,
    // which puts it in the options of the outermost builder.
    ...expressionMethods(
      (schema, options, ref) =>
        schemaToTypebox(schema, ref === undefined ? options : { ...options, ref }),
      adapterOptions,
    ),
    renderImport(options) {
      // `Codec` only when the code calls it (a wire parameter read from its text), and
      // `Static` only when type aliases are exported.
      const names = [
        ...(options?.code?.includes('Codec(') === true ? ['Codec'] : []),
        'Type',
        ...(options?.exportTypes === true ? ['type Static'] : []),
      ]
      return `import { ${names.join(', ')} } from 'typebox'`
    },
    renderTypeInfer(constName, typeName) {
      return `export type ${typeName}=Static<typeof ${constName}>`
    },
    reservedTypeNames: ['Type', 'Static', 'Codec', 'Compile'],
  }
}

function makeEffectAdapter(adapterOptions?: AdapterOptions): ComponentAdapter {
  return {
    ...expressionMethods(
      schemaToEffect,
      adapterOptions,
      /Schema\.suspend\(\(\)\s*=>\s*(\w+Schema)\)/gu,
    ),
    renderImport(options) {
      // The `effect` modules the code names, `Schema` always among them: an import nothing
      // reads fails `noUnusedLocals`. A name at the end of a longer one (`MySchemaIssue.`) or
      // after a dot is no call.
      const code = options?.code ?? ''
      const modules = [
        ...(/(?<![\w.])Effect\./u.test(code) ? ['Effect'] : []),
        'Schema',
        ...(/(?<![\w.])SchemaGetter\./u.test(code) ? ['SchemaGetter'] : []),
        ...(/(?<![\w.])SchemaIssue\./u.test(code) ? ['SchemaIssue'] : []),
        ...(/(?<![\w.])SchemaTransformation\./u.test(code) ? ['SchemaTransformation'] : []),
      ]
      return `import { ${modules.join(', ')} } from 'effect'`
    },
    renderTypeInfer(constName, typeName) {
      return `export type ${typeName}=Schema.Schema.Type<typeof ${constName}>`
    },
    wrapLazy(varName) {
      return `Schema.suspend(() => ${varName})`
    },
    // `Schema.Codec<T, unknown>` fixes the decoded type and leaves the encoded one free, so a
    // member that encodes differently, such as a property with a `default` (optional on the
    // encoded side), still fits; `Schema.Codec<T>` is `Codec<T, T>` and would not. Its services
    // stay `never`, which `Schema.toStandardSchemaV1` and `Schema.decodeUnknownSync` require;
    // `Schema.Schema<T>` leaves them `unknown`.
    cyclicAnnotation(typeName) {
      return `Schema.Codec<${typeName}, unknown>`
    },
    cyclicTypeStyle: { readonlyArrays: true },
    reservedTypeNames: ['Schema', 'Effect'],
    readsContentType: true,
    withRef(expr, ref) {
      return isBareIdent(expr) ? expr : `${expr}.annotate({identifier:${JSON.stringify(ref)}})`
    },
  }
}
