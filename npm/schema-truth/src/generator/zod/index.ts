import { UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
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
import { type, zod } from './schema/index.js'

/**
 * A JSON Schema document as the parts of a Zod module: what `schemaToZod` joins. A caller
 * that writes a module of its own takes the root's expression and declares it itself.
 */
export function schemaToZodParts(input: JSONSchema, options?: GenerateOptions) {
  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const baseOptions = emitOptionsOf(options)
  const codeExtensionsPresent =
    baseOptions.unsafeCodeExtensions && findCodeExtensionKeysInSchema(prepared).length > 0
  const toName = schemaNamer(baseOptions.openapi)
  const rootNameOfDocument = rootNameOf(prepared, toName)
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

  const schemaDefsCode = renderDefinitions(
    plan,
    toName,
    (def, name) => `const ${name}: z.ZodType<_${name}> = ${zod(def, name, true, emitOptions)}`,
  )

  const expression = zod(plan.root, rootName, true, emitOptions)

  return {
    comments: [
      ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
      shadowedWireMemberComments(schema, emitOptions).join('\n'),
    ].filter(Boolean),
    imports: `import * as z from 'zod'`,
    declarations: [typeDefsCode, schemaDefsCode].filter(Boolean),
    declaration: needsTypeDef
      ? `export const ${rootName}: z.ZodType<_${rootName}> = ${expression}`
      : `export const ${rootName} = ${expression}`,
    expression,
    ...(exportType && { type: `export type ${rootName} = z.infer<typeof ${rootName}>` }),
  }
}

/**
 * A whole JSON Schema document as a Zod module: imports, `$defs` in dependency order,
 * the root export, and the inferred type.
 */
export function schemaToZod(input: JSONSchema, options?: GenerateOptions) {
  return joinParts(schemaToZodParts(input, options))
}
