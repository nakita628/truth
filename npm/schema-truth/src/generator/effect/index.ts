import { DEFAULT_ROOT_NAME, UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import {
  definitionsOf,
  emitOptionsOf,
  findCodeExtensionKeysInSchema,
  hasRootSelfReference,
  hoistNestedRefs,
  joinParts,
  planDocument,
  renderDefinitions,
  rootNameOf,
  sanitizeSchema,
  schemaNamer,
  shadowedWireMemberComments,
  withPolymorphicBases,
  withRootDefinition,
} from '../../helper/index.js'
import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { effect, type } from './schema/index.js'

/**
 * A JSON Schema document as the parts of an Effect Schema module: what `schemaToEffect`
 * joins. A caller that writes a module of its own takes the root's expression and declares
 * it itself.
 */
export function schemaToEffectParts(input: JSONSchema, options?: GenerateOptions) {
  /** The root name when the document has none, or when its title would shadow the import. */
  const EFFECT_ROOT_FALLBACK = `${DEFAULT_ROOT_NAME}_`

  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const baseOptions = emitOptionsOf(options)
  const codeExtensionsPresent =
    baseOptions.unsafeCodeExtensions && findCodeExtensionKeysInSchema(prepared).length > 0
  const toName = schemaNamer(baseOptions.openapi)
  // A root named `Schema` would collide with `import { Schema } from 'effect'`.
  const pascalTitle = rootNameOf(prepared, toName, EFFECT_ROOT_FALLBACK)
  const rootNameOfDocument = pascalTitle === DEFAULT_ROOT_NAME ? EFFECT_ROOT_FALLBACK : pascalTitle
  // A definition that refers to the whole document names the root as a definition (#560).
  const schema = baseOptions.openapi ? prepared : withRootDefinition(prepared, rootNameOfDocument)
  const plan = planDocument(schema, rootNameOfDocument)
  const definitions = definitionsOf(baseOptions, plan.definitions)
  const emitOptions = definitions === undefined ? baseOptions : { ...baseOptions, definitions }
  const { rootName } = plan
  const needsTypeDef = plan.hasDefinitions || hasRootSelfReference(schema)

  const typeDefsCode = needsTypeDef
    ? [
        `type _${rootName} = ${type(plan.root, rootName)}`,
        renderDefinitions(plan, toName, (def, name) => `type _${name} = ${type(def, name)}`),
      ]
        .filter(Boolean)
        .join('\n\n')
    : ''

  // A recursive declaration needs an explicit annotation, since the schema is
  // referenced inside its own initializer. `Schema.Schema<T>` constrains only
  // the decoded `Type` — which is what `_X` describes and what the exported
  // type reads — while `Schema.Codec<T>` would also pin `Encoded` to `T` and
  // reject any field carrying a decoding default or other transformation.
  const schemaDefsCode = renderDefinitions(
    plan,
    toName,
    (def, name) =>
      `const ${name}: Schema.Schema<_${name}> = ${effect(def, name, true, emitOptions)}`,
  )

  const expression = effect(plan.root, rootName, true, emitOptions)
  const declaration = needsTypeDef
    ? `export const ${rootName}: Schema.Schema<_${rootName}> = ${expression}`
    : `export const ${rootName} = ${expression}`

  // `Effect` backs decoding defaults, `SchemaGetter` / `SchemaIssue` an intersection that
  // decodes every member, and `SchemaTransformation` the string case/boolean conversions;
  // import each only when one is emitted.
  const emitted = `${schemaDefsCode}\n${declaration}`
  const modules = [
    ...(/(?<![\w.])Effect\./u.test(emitted) ? ['Effect'] : []),
    'Schema',
    ...(emitted.includes('SchemaGetter.') ? ['SchemaGetter'] : []),
    ...(emitted.includes('SchemaIssue.') ? ['SchemaIssue'] : []),
    ...(emitted.includes('SchemaTransformation.') ? ['SchemaTransformation'] : []),
  ]

  return {
    comments: [
      ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
      shadowedWireMemberComments(schema, emitOptions).join('\n'),
    ].filter(Boolean),
    imports: `import { ${modules.join(', ')} } from "effect"`,
    declarations: [typeDefsCode, schemaDefsCode].filter(Boolean),
    declaration,
    expression,
    ...(exportType && { type: `export type ${rootName} = typeof ${rootName}.Type` }),
  }
}

/**
 * A whole JSON Schema document as an Effect Schema module: imports, `$defs` in
 * dependency order, the root export, and the inferred type.
 *
 * `options.readonly` is accepted for API symmetry and is a no-op: `Schema.Struct` and
 * `Schema.Array` are already readonly at the type level.
 */
export function schemaToEffect(input: JSONSchema, options?: GenerateOptions) {
  return joinParts(schemaToEffectParts(input, options))
}
