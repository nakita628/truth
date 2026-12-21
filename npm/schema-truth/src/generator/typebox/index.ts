import { NOT_KEYWORD_UNSUPPORTED_MARKER, UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import { isRootRef } from '../../guard/index.js'
import {
  cyclicDefinitionNames,
  definitionsOf,
  emitOptionsOf,
  hasNotKeyword,
  hasRootSelfReference,
  hoistNestedRefs,
  joinParts,
  missingDefinitionComment,
  planDocument,
  renderDefinitions,
  rootNameOf,
  sanitizeSchema,
  schemaNamer,
  withPolymorphicBases,
  withRootDefinition,
  findCodeExtensionKeysInSchema,
  resolveOpenAPIRef,
} from '../../helper/index.js'
import type { TypeboxOptions, TypeboxGenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { typebox } from './schema/index.js'

export type { TypeboxGenerateOptions } from '../../options/index.js'

/** The import line, carrying `Codec` only when the emitted source calls it. */
function importLine(emitted: string) {
  return `import { ${emitted.includes('Codec(') ? 'Codec, ' : ''}Type, type Static } from 'typebox'`
}

/**
 * A JSON Schema document as the parts of a TypeBox module: what `schemaToTypebox` joins. A
 * caller that writes a module of its own takes the root's expression and declares it itself.
 * A `$ref` cycle cannot be expressed with plain `const` declarations, so the root of a cyclic
 * document is one `Type.Cyclic($defs, root)` map instead.
 */
export function schemaToTypeboxParts(input: JSONSchema, options?: TypeboxGenerateOptions) {
  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const openapi = options?.openapi ?? false
  const hostRef = options?.ref
  const toName = schemaNamer(openapi)
  const rootNameOfDocument = rootNameOf(prepared, toName)
  // A definition that refers to the whole document names the root as a definition (#560).
  const schema = openapi ? prepared : withRootDefinition(prepared, rootNameOfDocument)
  const plan = planDocument(schema, rootNameOfDocument)
  const { rootName } = plan
  const definitions = definitionsOf(emitOptionsOf(options), plan.definitions)
  const genOptions: TypeboxOptions = {
    openapi,
    readonly: options?.readonly ?? false,
    ...(options?.paramIn !== undefined && { paramIn: options.paramIn }),
    ...(definitions !== undefined && { definitions }),
    ...(options?.unsafeCodeExtensions === true && { unsafeCodeExtensions: true }),
  }
  const rootOptions = hostRef === undefined ? genOptions : { ...genOptions, ref: hostRef }
  const codeExtensionsPresent =
    options?.unsafeCodeExtensions === true && findCodeExtensionKeysInSchema(prepared).length > 0
  const comments = [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    ...(hasNotKeyword(schema) ? [NOT_KEYWORD_UNSUPPORTED_MARKER] : []),
  ]
  const typeExport = exportType && { type: `export type ${rootName} = Static<typeof ${rootName}>` }

  // A `$ref` cycle cannot be expressed with plain `const` declarations: the
  // first one would reference a peer declared later. TypeBox v1 answers this
  // with `Type.Cyclic($defs, root)`, where members refer to each other by name
  // through `Type.Ref`. Once any cycle is present every definition moves into
  // that one map, so a non-cyclic definition referencing a cyclic one still
  // resolves.
  const rootSelfReferential = hasRootSelfReference(
    plan.root,
    (ref) => isRootRef(ref) || (openapi && resolveOpenAPIRef(ref) === rootName),
  )
  const isCyclic = rootSelfReferential || cyclicDefinitionNames(schema).size > 0

  if (isCyclic) {
    const cyclicRefs = new Set([...plan.orderedNames.map(toName), rootName])
    const cyclicOptions = { ...genOptions, cyclicRefs }
    const members = [
      ...plan.nonRootNames.map((name) => {
        const def = plan.definitions[name]
        const pc = toName(name)
        return def
          ? `${pc}: ${typebox(def, pc, true, cyclicOptions)}`
          : missingDefinitionComment(name)
      }),
      `${rootName}: ${typebox(plan.root, rootName, true, cyclicOptions)}`,
    ].join(',\n')

    const cyclicRefOpt = hostRef === undefined ? '' : `,{ref:${JSON.stringify(hostRef)}}`
    const expression = `Type.Cyclic({\n${members}\n},'${rootName}'${cyclicRefOpt})`
    const declaration = `export const ${rootName} = ${expression}`
    return {
      comments,
      imports: importLine(declaration),
      declarations: [],
      declaration,
      expression,
      ...typeExport,
    }
  }

  const schemaDefsCode = renderDefinitions(
    plan,
    toName,
    (def, name) => `const ${name} = ${typebox(def, name, true, genOptions)}`,
  )

  const expression = typebox(plan.root, rootName, true, rootOptions)
  const declaration = `export const ${rootName} = ${expression}`
  return {
    comments,
    imports: importLine(`${schemaDefsCode}\n${declaration}`),
    declarations: [schemaDefsCode].filter(Boolean),
    declaration,
    expression,
    ...typeExport,
  }
}

/**
 * A whole JSON Schema document as a TypeBox module. A `$ref` cycle cannot be expressed
 * with plain `const` declarations, so a cyclic document becomes one
 * `Type.Cyclic($defs, root)` map instead.
 */
export function schemaToTypebox(input: JSONSchema, options?: TypeboxGenerateOptions) {
  return joinParts(schemaToTypeboxParts(input, options))
}
