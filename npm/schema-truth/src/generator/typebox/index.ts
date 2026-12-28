import { NOT_KEYWORD_UNSUPPORTED_MARKER, UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import { isFalseSchema, isRootRef, isStringWireLocation } from '../../guard/index.js'
import {
  cyclicDefinitionNames,
  definitionsOf,
  emitOptionsOf,
  hasNotKeyword,
  hasRootSelfReference,
  hoistNestedRefs,
  missingDefinitionComment,
  planDocument,
  refTarget,
  renderDefinitions,
  rootNameOf,
  sanitizeSchema,
  schemaConstNamer,
  schemaTypeName,
  walkSchema,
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
 * A whole JSON Schema document as a TypeBox module. A `$ref` cycle cannot be expressed
 * with plain `const` declarations, so a cyclic document becomes one
 * `Type.Cyclic($defs, root)` map instead.
 */
export function schemaToTypebox(input: JSONSchema, options?: TypeboxGenerateOptions) {
  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const openapi = options?.openapi ?? false
  const hostRef = options?.ref
  const toName = schemaConstNamer(openapi)
  const rootNameOfDocument = rootNameOf(prepared, toName)
  // A definition that refers to the whole document names the root as a definition (#560).
  const schema = openapi ? prepared : withRootDefinition(prepared, rootNameOfDocument, toName)
  const plan = planDocument(schema, rootNameOfDocument, toName)
  const { rootName, constNames } = plan
  const constNameOf = schemaConstNamer(openapi, constNames)
  const definitions = definitionsOf(emitOptionsOf(options), plan.definitions)
  const genOptions: TypeboxOptions = {
    openapi,
    readonly: options?.readonly ?? false,
    constNames,
    ...(options?.paramIn !== undefined && { paramIn: options.paramIn }),
    ...(definitions !== undefined && { definitions }),
    ...(options?.unsafeCodeExtensions === true && { unsafeCodeExtensions: true }),
  }
  const rootOptions = hostRef === undefined ? genOptions : { ...genOptions, ref: hostRef }
  const codeExtensionsPresent =
    options?.unsafeCodeExtensions === true && findCodeExtensionKeysInSchema(prepared).length > 0
  const comments = [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    // A schema no value matches (`{ not: {} }`) is `Type.Never()`, which leaves nothing out.
    ...(isStringWireLocation(options?.paramIn) && hasNotKeyword(schema) && !isFalseSchema(schema)
      ? [NOT_KEYWORD_UNSUPPORTED_MARKER]
      : []),
  ]
  const typeExport = exportType
    ? [`export type ${schemaTypeName(rootName)} = Static<typeof ${rootName}>`]
    : []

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
  // The root is declared last, so a definition that refers to it needs the map as well.
  const isRootReadByDefinition = plan.nonRootNames.some((name) => {
    const nodes = walkSchema(plan.definitions[name], { skipData: true, skipDefinitions: true })
    return [...nodes].some(({ $ref }) => {
      if (typeof $ref !== 'string') return false
      const target = refTarget($ref, constNameOf(name), true, genOptions)
      return 'name' in target && target.name === rootName
    })
  })
  const isCyclic =
    rootSelfReferential || isRootReadByDefinition || cyclicDefinitionNames(schema).size > 0

  if (isCyclic) {
    const cyclicRefs = new Set([...plan.orderedNames.map(constNameOf), rootName])
    const cyclicOptions = { ...genOptions, cyclicRefs }
    const members = [
      ...plan.nonRootNames.map((name) => {
        const def = plan.definitions[name]
        const pc = constNameOf(name)
        // `false` is a schema too.
        return def === undefined
          ? missingDefinitionComment(name)
          : `${pc}: ${typebox(def, pc, true, cyclicOptions)}`
      }),
      `${rootName}: ${typebox(plan.root, rootName, true, cyclicOptions)}`,
    ].join(',\n')

    const cyclicRefOpt = hostRef === undefined ? '' : `,{ref:${JSON.stringify(hostRef)}}`
    const cyclicExport = `export const ${rootName} = Type.Cyclic({\n${members}\n},'${rootName}'${cyclicRefOpt})`
    return [...comments, importLine(cyclicExport), cyclicExport, ...typeExport].join('\n\n')
  }

  const schemaDefsCode = renderDefinitions(
    plan,
    constNameOf,
    (def, name) => `const ${name} = ${typebox(def, name, true, genOptions)}`,
  )

  const rootExport = `export const ${rootName} = ${typebox(plan.root, rootName, true, rootOptions)}`
  return [
    ...comments,
    importLine(`${schemaDefsCode}\n${rootExport}`),
    schemaDefsCode,
    rootExport,
    ...typeExport,
  ]
    .filter(Boolean)
    .join('\n\n')
}
