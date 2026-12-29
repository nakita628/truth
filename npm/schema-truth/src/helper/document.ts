import {
  DEFAULT_ROOT_NAME,
  GLOBAL_TYPE_NAMES,
  MISSING_DEFINITION_PREFIX,
  WEB_GLOBAL_TYPE_NAMES,
} from '../constants/index.js'
import { isValidIdentifier } from '../guard/index.js'
import type { EmitOptions, GenerateOptions } from '../options/index.js'
import type { JSONSchema } from '../parser/index.js'
import { ownValue } from '../utils/index.js'
import { definitionRef } from './definition-ref.js'
import { toIdentifierPascalCase, toPascalCase } from './identifier.js'
import { resolveSchemaDependenciesFromSchema } from './resolve-schema-dependencies-from-schema.js'
import { isAssertion, sanitizeSchema } from './sanitize.js'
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
 * How a document names its schemas, always by a valid identifier. A plain JSON Schema name
 * that is one keeps its underscores for back-compat, where an OpenAPI component name does not.
 */
export function schemaNamer(openapi: boolean | undefined) {
  return (name: string) =>
    openapi === true || !isValidIdentifier(name) ? toIdentifierPascalCase(name) : toPascalCase(name)
}

/** The `const` a schema is declared as: its name with `Schema` after it, written once. */
export function schemaConstName(name: string) {
  return name.endsWith('Schema') ? name : `${name}Schema`
}

/** The names of {@link GLOBAL_TYPE_NAMES} and {@link WEB_GLOBAL_TYPE_NAMES}, looked up by name. */
const GLOBAL_TYPES: ReadonlySet<string> = new Set([...GLOBAL_TYPE_NAMES, ...WEB_GLOBAL_TYPE_NAMES])

/**
 * The type of the schema `schemaConstName` declares: the name without `Schema` after it. A name
 * that is a global type of TypeScript's library has `Type` after it (`RecordType`): the type
 * would hide the global one in the module, and the generated code reads `Record` (#846). So does
 * a global type of the web platform, which code beside the schemas reads (`ResponseType`, #849).
 * `ResponseType` and `ReadableStreamType` are DOM types too, but no Node.js global, and the code
 * reads the class, not the union of its `type` values, so the name stays.
 */
export function schemaTypeName(constName: string) {
  const name = constName.endsWith('Schema') ? constName.slice(0, -'Schema'.length) : constName
  if (name === '') return constName
  return GLOBAL_TYPES.has(name) ? `${name}Type` : name
}

/**
 * `schemaNamer`, naming the `const` a definition is declared as (`AddressSchema`): the one
 * `constNames` holds for it, which a document's plan gives, else the one its name spells.
 */
export function schemaConstNamer(
  openapi: boolean | undefined,
  constNames?: ReadonlyMap<string, string>,
) {
  const toName = schemaNamer(openapi)
  return (name: string) => constNames?.get(name) ?? schemaConstName(toName(name))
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
 * The comment left where a `$ref` names a definition the document does not hold. A line
 * terminator in the name would end the comment, so it is written as a space.
 */
export function missingDefinitionComment(name: string) {
  return `${MISSING_DEFINITION_PREFIX}${name.replaceAll(/[\n\r\u2028\u2029]/gu, ' ')}`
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
  /** The definition that is the root, when one is ({@link rootDefinitionKey}). */
  readonly rootDefinition: JSONSchema | undefined
  /** `orderedNames` without the root's own definition. */
  readonly nonRootNames: readonly string[]
  /** The `const` each definition is declared as, the root's own definition as the root. */
  readonly constNames: ReadonlyMap<string, string>
  /** The schema emitted as the root: `rootDefinition`, else the document itself. */
  readonly root: JSONSchema
}

/**
 * What a schema says that a generator reads: its assertions, and the keywords read around
 * them. A title or a description says nothing about a value, nor does a key no generator
 * knows.
 */
function statementsOf(schema: JSONSchema) {
  return Object.entries(schema).filter(
    ([key]) =>
      isAssertion(key) ||
      key === 'default' ||
      key === 'discriminator' ||
      key === 'nullable' ||
      key.startsWith('x-'),
  )
}

/**
 * The key of the definition that is the document's root, or `undefined` when the root is a
 * schema of its own. The two have to share a `const`, and one of these has to hold:
 *
 * - The root is a `$ref` to the definition.
 * - The root says what the definition says. Some generators write a recursive type twice,
 *   once as the root and once for its references to name.
 * - The root asserts nothing beyond `type: 'object'`, and its title is the definition's name.
 *
 * Sharing the `const` is not enough. A title and a definition may be named apart and still
 * spell one (`OrderSchema` and `Order`), and the root was then lost with all it asserts
 * (#717).
 */
export function rootDefinitionKey(
  schema: JSONSchema,
  rootName: string,
  toName: (name: string) => string,
) {
  const said = statementsOf(schema)
  const isBareObject = said.every(
    ([key, value]) => !isAssertion(key) || (key === 'type' && value === 'object'),
  )
  // A `type` beside a `$ref` repeats the type of what it names (see `withRefSiblings`).
  const isReference = said.every(([key]) => key === '$ref' || key === 'type')
  const referred = isReference ? definitionRef(schema.$ref ?? '')?.name : undefined
  // `withRootDefinition` keys the root by its `const`, with a `#` ahead of it where another
  // definition has that key. Effect's `Schema_`, the root of a document without a title, is
  // a name no definition spells, so only that key is the same.
  const sharing = Object.entries(collectDefinitions(schema)).filter(
    ([key]) => toName(key) === rootName || key.replace(/^#+/u, '') === rootName,
  )
  const root =
    sharing.find(([key]) => key === referred) ??
    sharing.find(([key, definition]) =>
      isBareObject
        ? toPascalCase(schema.title ?? key) === toPascalCase(key)
        : JSON.stringify(said) === JSON.stringify(statementsOf(definition)),
    )
  return root?.[0]
}

/**
 * The `const` each definition is declared as, no two of them alike. The definition that is
 * the root has the root's. Any other has the one its name spells, with another `Schema`
 * after it for as long as the root or an earlier definition has that one already
 * (`OrderSchemaSchema`), or the module imports something by that name (`imported`).
 *
 * Names are told apart by the type declared beside the `const`: `Schema` and `SchemaSchema`
 * are two names and one type.
 */
function constNamesOf(
  keys: readonly string[],
  rootKey: string | undefined,
  rootName: string,
  toName: (name: string) => string,
  imported: string | undefined,
) {
  const constNames = new Map(rootKey === undefined ? [] : [[rootKey, rootName]])
  const declared = new Set([schemaTypeName(rootName)])
  for (const key of keys) {
    if (key === rootKey) continue
    let constName = toName(key)
    while (constName === imported || declared.has(schemaTypeName(constName))) {
      constName = `${constName}Schema`
    }
    declared.add(schemaTypeName(constName))
    constNames.set(key, constName)
  }
  return constNames
}

/**
 * The plan of a document: its definitions in dependency order, which of them, if any, is the
 * root, and the `const` each is declared as. No definition is declared as `imported`, a name
 * the module has from an import.
 */
export function planDocument(
  schema: JSONSchema,
  rootName: string,
  toName: (name: string) => string,
  imported?: string,
) {
  const definitions = collectDefinitions(schema)
  const hasDefinitions = Object.keys(definitions).length > 0
  const orderedNames = hasDefinitions ? resolveSchemaDependenciesFromSchema(schema) : []
  const rootKey = rootDefinitionKey(schema, rootName, toName)
  const rootDefinition = rootKey === undefined ? undefined : ownValue(definitions, rootKey)
  return {
    rootName,
    definitions,
    hasDefinitions,
    orderedNames,
    rootDefinition,
    nonRootNames:
      rootDefinition === undefined ? orderedNames : orderedNames.filter((name) => name !== rootKey),
    constNames: constNamesOf(Object.keys(definitions), rootKey, rootName, toName, imported),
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
