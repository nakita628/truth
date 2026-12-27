import { UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import {
  definitionsOf,
  emitOptionsOf,
  findCodeExtensionKeysInSchema,
  hoistNestedRefs,
  missingDefinitionComment,
  planDocument,
  rootNameOf,
  sanitizeSchema,
  schemaConstNamer,
  schemaTypeName,
  shadowedWireMemberComments,
  typeDeclaration,
  withPolymorphicBases,
  withRootDefinition,
} from '../../helper/index.js'
import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { zod } from './schema/index.js'

/**
 * A whole JSON Schema document as a Zod module: imports, `$defs` in dependency order,
 * the root export, and the inferred type. A definition refers to another by its `const`,
 * and to one declared after it in a getter, as Zod writes a recursive object.
 */
export function schemaToZod(input: JSONSchema, options?: GenerateOptions) {
  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const baseOptions = emitOptionsOf(options)
  const codeExtensionsPresent =
    baseOptions.unsafeCodeExtensions && findCodeExtensionKeysInSchema(prepared).length > 0
  const toName = schemaConstNamer(baseOptions.openapi)
  const rootNameOfDocument = rootNameOf(prepared, toName)
  // A definition that refers to the whole document names the root as a definition (#560).
  const schema = baseOptions.openapi
    ? prepared
    : withRootDefinition(prepared, rootNameOfDocument, toName)
  const plan = planDocument(schema, rootNameOfDocument, toName)
  const definitions = definitionsOf(baseOptions, plan.definitions)
  const { rootName, constNames } = plan
  const constNameOf = schemaConstNamer(baseOptions.openapi, constNames)
  const emitOptions = {
    ...baseOptions,
    constNames,
    ...(definitions !== undefined && { definitions }),
  }
  // Each definition with the names declared from it on: a reference to one of those is
  // read in a getter, the form Zod writes a recursive object in, and every other is the
  // `const` declared before it.
  const names = [...plan.nonRootNames.map(constNameOf), rootName]
  const declarations = [...plan.nonRootNames, rootName].map((key, index) => {
    const name = names[index] ?? key
    const def = index === plan.nonRootNames.length ? plan.root : plan.definitions[key]
    return {
      key,
      name,
      def,
      code:
        def === undefined
          ? undefined
          : zod(def, name, true, { ...emitOptions, cyclicRefs: new Set(names.slice(index)) }),
    }
  })
  // A cycle no object property closes, as a tuple holding itself does, is read through
  // `z.lazy`, and TypeScript needs the types of what it joins written out (TS7022): the
  // `const` that reads another through it and the one it reads, each under the name of the
  // type the module exports for it. An OpenAPI component's cycle is the host's to close and
  // to type.
  const annotated = new Set(
    baseOptions.openapi
      ? []
      : declarations.flatMap(({ name, code }) => {
          const read = [...(code ?? '').matchAll(/z\.lazy\(\(\) => ([\w$]+)\)/gu)].map(
            ([, target]) => target ?? name,
          )
          return read.length === 0 ? [] : [name, ...read]
        }),
  )
  const typeOf = (name: string) =>
    annotated.has(name) ? schemaTypeName(name) : `z.infer<typeof ${name}>`
  const flavour = { inferRoot: typeOf, readonly: false, refType: typeOf, constNames }
  const definitionsCode = declarations.slice(0, -1).map(({ key, name, def, code }) => {
    if (def === undefined || code === undefined) return missingDefinitionComment(key)
    return annotated.has(name)
      ? `type ${schemaTypeName(name)} = ${typeDeclaration(def, flavour, rootName)}\n\nconst ${name}: z.ZodType<${schemaTypeName(name)}> = ${code}`
      : `const ${name} = ${code}`
  })
  const rootCode = declarations.at(-1)?.code ?? 'z.any()'
  const rootType = schemaTypeName(rootName)

  return [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    shadowedWireMemberComments(schema, emitOptions).join('\n'),
    `import * as z from 'zod'`,
    ...definitionsCode,
    // The type of a root that is written out is the one exported.
    ...(annotated.has(rootName)
      ? [
          `${exportType ? 'export ' : ''}type ${rootType} = ${typeDeclaration(plan.root, flavour, rootName)}`,
          `export const ${rootName}: z.ZodType<${rootType}> = ${rootCode}`,
        ]
      : [
          `export const ${rootName} = ${rootCode}`,
          ...(exportType ? [`export type ${rootType} = z.infer<typeof ${rootName}>`] : []),
        ]),
  ]
    .filter(Boolean)
    .join('\n\n')
}
