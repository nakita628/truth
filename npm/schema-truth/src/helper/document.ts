import { DEFAULT_ROOT_NAME, MISSING_DEFINITION_PREFIX } from '../constants/index.js'
import type { EmitOptions, GenerateOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { ownValue } from '../utils/index.js'
import { toIdentifierPascalCase, toPascalCase } from './identifier.js'
import { resolveSchemaDependenciesFromSchema } from './resolve-schema-dependencies-from-schema.js'
import { sanitizeSchema } from './sanitize.js'
import { collectDefinitions } from './schema.js'
import type { SchemaDefinitions } from './schema.js'

/** The node options of a document generation, with the unset parameter options left out. */
export function emitOptionsOf(options: GenerateOptions | undefined) {
  return {
    openapi: options?.openapi ?? false,
    readonly: options?.readonly ?? false,
    unsafeCodeExtensions: options?.unsafeCodeExtensions ?? false,
    ...(options?.paramIn !== undefined && { paramIn: options.paramIn }),
    ...(options?.style !== undefined && { style: options.style }),
    ...(options?.explode !== undefined && { explode: options.explode }),
    ...(options?.allowEmptyValue !== undefined && { allowEmptyValue: options.allowEmptyValue }),
    ...(options?.contentType !== undefined && { contentType: options.contentType }),
    ...(options?.properties !== undefined && { properties: options.properties }),
    ...(options?.definitions !== undefined && {
      definitions: givenDefinitions(options.definitions),
    }),
  }
}

const sanitizedDefinitions = new WeakMap<object, SchemaDefinitions>()

/**
 * The definitions a caller hands over, read as the document's own are: each through
 * `sanitizeSchema`, so a keyword of the wrong type in one of them is left out where a walk
 * would trip on it. A caller generating many schemas against one set (`oas-truth`, for the
 * components a `$ref` names) hands the same object every time, and it is read once.
 */
function givenDefinitions(definitions: SchemaDefinitions) {
  const known = sanitizedDefinitions.get(definitions)
  if (known !== undefined) return known
  const sanitized = Object.fromEntries(
    Object.entries(definitions).map(([name, schema]) => [name, sanitizeSchema(schema)]),
  )
  sanitizedDefinitions.set(definitions, sanitized)
  return sanitized
}

/**
 * `options.definitions` plus the document's own `$defs` / `definitions`. The document
 * wins on a shared name. `undefined` when neither holds a schema.
 */
export function definitionsOf(
  options: EmitOptions | undefined,
  document: { readonly [name: string]: JSONSchema },
) {
  if (Object.keys(document).length === 0 && options?.definitions === undefined) return undefined
  return { ...options?.definitions, ...document }
}

/**
 * How a document names its schemas. An OpenAPI component name is always made a valid
 * identifier; a plain JSON Schema title keeps its hyphens and underscores for back-compat.
 */
export function schemaNamer(openapi: boolean | undefined) {
  return openapi === true ? toIdentifierPascalCase : toPascalCase
}

/** The name the root schema is exported under: its `title`, or `fallback`. */
export function rootNameOf(
  schema: JSONSchema,
  toName: (name: string) => string,
  fallback: string = DEFAULT_ROOT_NAME,
) {
  return schema.title ? toName(schema.title) : fallback
}

/**
 * A generated document, apart: what `schemaTo<Lib>` joins into a module. A caller that lays
 * out a module of its own, as oas-truth does to declare each schema under its own name, takes
 * the parts in place of the text.
 */
export type SchemaParts = {
  /** The comment blocks above the import: the marker of the code extensions, the warnings. */
  readonly comments: readonly string[]
  /** The import line of the library, naming what the code below it reads. */
  readonly imports: string
  /** What the root reads and is declared ahead of it: recursive types, definitions, a scope. */
  readonly declarations: readonly string[]
  /** The root's declaration: `export const <Name> = <expression>`. */
  readonly declaration: string
  /** The root's expression, which is all of the document when `declarations` is empty. */
  readonly expression: string
  /** The declaration of the inferred type, when the type is exported. */
  readonly type?: string
}

/** The parts of a document as the text of one module, a blank line between them. */
export function joinParts(parts: SchemaParts) {
  return [
    ...parts.comments,
    parts.imports,
    ...parts.declarations,
    parts.declaration,
    ...(parts.type === undefined ? [] : [parts.type]),
  ].join('\n\n')
}

/** The comment left where a `$ref` names a definition the document does not hold. */
export function missingDefinitionComment(name: string) {
  return `${MISSING_DEFINITION_PREFIX}${name}`
}

/** What a document generator has to lay out, read once from the schema. */
export type DocumentPlan = {
  /** The name of the exported root schema. */
  readonly rootName: string
  /** `definitions` and `$defs` as one map. */
  readonly definitions: { readonly [k: string]: JSONSchema }
  /** Whether the map holds anything. */
  readonly hasDefinitions: boolean
  /** Every definition name, in dependency order: a definition after what it refers to. */
  readonly orderedNames: readonly string[]
  /** The definition that shares the root's name, when one does: it *is* the root. */
  readonly rootDefinition: JSONSchema | undefined
  /** `orderedNames` without the root's own definition. */
  readonly nonRootNames: readonly string[]
  /** The schema emitted as the root: `rootDefinition`, else the document itself. */
  readonly root: JSONSchema
}

/**
 * The plan of a document: its definitions in dependency order, and which of them, if
 * any, is the root under another name.
 */
export function planDocument(schema: JSONSchema, rootName: string) {
  const definitions = collectDefinitions(schema)
  const hasDefinitions = Object.keys(definitions).length > 0
  const orderedNames = hasDefinitions ? resolveSchemaDependenciesFromSchema(schema) : []
  const rootDefinition = ownValue(definitions, rootName)
  return {
    rootName,
    definitions,
    hasDefinitions,
    orderedNames,
    rootDefinition,
    nonRootNames:
      rootDefinition === undefined
        ? orderedNames
        : orderedNames.filter((name) => name !== rootName),
    root: rootDefinition ?? schema,
  }
}

/**
 * Every non-root definition rendered through `render` and joined as paragraphs, with a
 * comment standing in for a definition the document names but does not hold.
 */
export function renderDefinitions(
  plan: DocumentPlan,
  toName: (name: string) => string,
  render: (definition: JSONSchema, name: string) => string,
) {
  return plan.nonRootNames
    .map((name) => {
      const definition = plan.definitions[name]
      return definition === undefined
        ? missingDefinitionComment(name)
        : render(definition, toName(name))
    })
    .join('\n\n')
}
