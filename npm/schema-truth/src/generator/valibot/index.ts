import { UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import {
  definitionEmitOptions,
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
  withPolymorphicBases,
  withRootDefinition,
} from '../../helper/index.js'
import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { type, valibot } from './schema/index.js'

/**
 * The annotation of a `const` read in its own initializer. `GenericSchema<TInput, TOutput>`
 * pins the input to the output when given a single argument, which rejects any schema whose
 * input differs (a field with a `default`, say), so only the output is constrained: what
 * `v.InferOutput` reads.
 */
function annotation(constName: string) {
  return `v.GenericSchema<unknown, ${schemaTypeName(constName)}>`
}

/**
 * A whole JSON Schema document as a Valibot module: imports, `$defs` in dependency
 * order, the root export, and the inferred output type. A definition refers to another by
 * its `const`, and to one declared after it, as in a cycle, through `v.lazy`.
 */
export function schemaToValibot(input: JSONSchema, options?: GenerateOptions) {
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
  // read through `v.lazy`, and every other is the `const` declared before it.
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
          : valibot(def, name, true, {
              ...(index === plan.nonRootNames.length
                ? emitOptions
                : definitionEmitOptions(emitOptions)),
              cyclicRefs: new Set(names.slice(index)),
            }),
    }
  })
  // A schema read in its own initializer needs its type written out (TS7022): the `const`
  // that reads another through `v.lazy` and the one it reads are annotated with the types
  // the module exports for them. An OpenAPI component's cycle is the host's to close and
  // to type.
  const annotated = new Set(
    baseOptions.openapi
      ? []
      : declarations.flatMap(({ name, code }) => {
          const read = [...(code ?? '').matchAll(/v\.lazy\(\(\) => ([\w$]+)\)/gu)].map(
            ([, target]) => target ?? name,
          )
          return read.length === 0 ? [] : [name, ...read]
        }),
  )
  const typeOf = (name: string) =>
    annotated.has(name) ? schemaTypeName(name) : `v.InferOutput<typeof ${name}>`
  const definitionsCode = declarations.slice(0, -1).map(({ key, name, def, code }) => {
    if (def === undefined || code === undefined) return missingDefinitionComment(key)
    return annotated.has(name)
      ? `type ${schemaTypeName(name)} = ${type(def, rootName, typeOf, constNames)}\n\nconst ${name}: ${annotation(name)} = ${code}`
      : `const ${name} = ${code}`
  })
  const rootCode = declarations.at(-1)?.code ?? 'v.any()'
  const rootType = schemaTypeName(rootName)

  return [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    shadowedWireMemberComments(schema, emitOptions).join('\n'),
    `import * as v from 'valibot'`,
    ...definitionsCode,
    // The type of a root that is written out is the one exported.
    ...(annotated.has(rootName)
      ? [
          `${exportType ? 'export ' : ''}type ${rootType} = ${type(plan.root, rootName, typeOf, constNames)}`,
          `export const ${rootName}: ${annotation(rootName)} = ${rootCode}`,
        ]
      : [
          `export const ${rootName} = ${rootCode}`,
          ...(exportType ? [`export type ${rootType} = v.InferOutput<typeof ${rootName}>`] : []),
        ]),
  ]
    .filter(Boolean)
    .join('\n\n')
}
