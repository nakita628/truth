import type { SchemaDefinitions } from '../helper/schema.js'
import type { ParamIn, ParamStyle } from '../parser/index.js'

/** The options every `schemaTo<Library>` document generator accepts. */
export type GenerateOptions = {
  /** Also export the inferred TypeScript type. Default: `true`. */
  readonly exportType?: boolean
  /** Name schemas as OpenAPI components are named, and resolve `#/components/schemas/` refs. */
  readonly openapi?: boolean
  /** Emit readonly arrays and objects. */
  readonly readonly?: boolean
  /** Honour the code-emitting `x-*` extensions. Unsafe: see `helper/code-extensions.ts`. */
  readonly unsafeCodeExtensions?: boolean
  /** The OpenAPI parameter location the schema is emitted for; its values are coerced from text. */
  readonly paramIn?: ParamIn
  /**
   * The parameter's `style`, which decides how its text is split into an array or an
   * object (`form` with `explode: false` reads `1,2,3`, `deepObject` gathers `deep[key]`).
   * Defaults to `form` for `query` / `cookie` / `formData` and `simple` for `path` / `header`.
   * Applies to the root schema. A property's own serialization is `x-style` / `x-explode` /
   * `x-allowEmptyValue`, or {@link GenerateOptions.properties}. Ignored with a
   * `contentType`, as OpenAPI ignores it for a parameter given by `content`. Honoured by Zod,
   * Valibot, Effect Schema and ArkType; a no-op for TypeBox, Ajv and Yup.
   */
  readonly style?: ParamStyle
  /**
   * The parameter's `explode`. Defaults to `true` for `style: form`, else `false`. Honoured
   * where `style` is, and ignored with a `contentType` as `style` is.
   */
  readonly explode?: boolean
  /**
   * The parameter's `allowEmptyValue` — an empty value reads as an absent one. Honoured
   * where `style` is.
   */
  readonly allowEmptyValue?: boolean
  /**
   * The media type of the parameter's `content`. A JSON one (`application/json`, `*+json`)
   * reads the text as a JSON document and validates it without coercion; any other reads
   * the text as it is, split by no `style`. Honoured where `style` is. Text that is not JSON
   * is an issue, and a JSON one types the schema's input as the value of its schema, which a
   * contract client passes and its transport sends as JSON text (a string as `"abc"`). A Zod
   * schema on a `$ref` cycle and an ArkType schema in a `scope` keep `unknown`.
   */
  readonly contentType?: string
  /**
   * Per-property serialization for an object schema emitted with `paramIn`: each named
   * property is read with its own `style` / `explode` / `allowEmptyValue` instead of the
   * root's, or as the media type of its `contentType`, as the root reads its own. A keyword on
   * the property (`x-style`, `x-explode`, `x-allowEmptyValue`) fills whatever this map leaves
   * unset, and survives inside `$defs`. Honoured where `style` is.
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
   * Named schemas used to reconcile a `default` written beside a `$ref`. `schemaTo*`
   * fills this from the document's `$defs` / `definitions`. Honoured by Zod, Valibot,
   * Effect Schema and TypeBox.
   */
  readonly definitions?: SchemaDefinitions
}

/**
 * The options threaded through every node emitter: `GenerateOptions` without `exportType`.
 *
 * `constNames` holds the `const` each definition of the document is declared as, by its key.
 * A reference to a definition reads it here, as the `const` its name spells may be the root's
 * or another definition's. A name it does not hold is declared as it is spelled.
 *
 * `cyclicRefs` holds the names on a `$ref` cycle of the document `schemaToZod` is writing.
 * A reference to one of them cannot be a bare `const` read where the module is evaluated,
 * so the property that holds it becomes a getter, and the code inside it is `deferred`:
 * read after every declaration is made. Left out, every reference within a document is
 * read through `z.lazy`.
 */
export type EmitOptions = Omit<GenerateOptions, 'exportType'> & {
  readonly constNames?: ReadonlyMap<string, string>
  readonly cyclicRefs?: ReadonlySet<string>
  /**
   * The `const` names of the definitions on a `$ref` cycle of the document `schemaToZod` is
   * writing. A parameter read as JSON whose schema reads one keeps an untyped input: its
   * type would reach the type TypeScript is still inferring (#873).
   */
  readonly cyclicConsts?: ReadonlySet<string>
  readonly deferred?: boolean
}

/**
 * Generation options threaded through every TypeBox emitter. `constNames` is the one of
 * {@link EmitOptions}.
 *
 * `cyclicRefs` holds the PascalCase names that `schemaToTypebox` is emitting
 * inside a single `Type.Cyclic($defs, root)` map. References to those names
 * become `Type.Ref('Name')` instead of a bare identifier, because a `const`
 * cannot reference a peer that is declared later in the cycle.
 *
 * `ref` is a host `$ref` name for the **current** node only (the outermost
 * `Type.*` factory). Nested calls drop it so properties and `$defs` members
 * do not inherit the root's name.
 */
export type TypeboxOptions = {
  readonly openapi?: boolean
  readonly readonly?: boolean
  readonly paramIn?: ParamIn
  readonly constNames?: ReadonlyMap<string, string>
  readonly cyclicRefs?: ReadonlySet<string>
  readonly ref?: string
  /** Definitions a `default` beside a `$ref` is checked against. */
  readonly definitions?: SchemaDefinitions
  /** Read `x-codec`, the one code extension TypeBox has. Unsafe: see `helper/code-extensions.ts`. */
  readonly unsafeCodeExtensions?: boolean
}

/** The options of `schemaToTypebox`: the common ones, plus a host `$ref` name. */
export type TypeboxGenerateOptions = GenerateOptions & {
  /**
   * Host `$ref` name for OpenAPI component registration. TypeBox has no
   * post-construction `.meta()`, so this lands in the outermost builder's
   * options (`Type.String({ref})`, `Type.Object({…},{ref})`, or the third
   * argument of `Type.Cyclic`). Named `$defs` members are not given this
   * value. Omit it and the emit is unchanged.
   */
  readonly ref?: string
}
