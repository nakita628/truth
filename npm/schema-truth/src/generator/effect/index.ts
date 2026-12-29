import { DEFAULT_ROOT_NAME, UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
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
import { effect, type } from './schema/index.js'

/**
 * A whole JSON Schema document as an Effect Schema module: imports, `$defs` in
 * dependency order, the root export, and the inferred type. A definition refers to another
 * by its `const`, and to one declared after it, as in a cycle, through `Schema.suspend`.
 *
 * `options.readonly` is accepted for API symmetry and is a no-op: `Schema.Struct` and
 * `Schema.Array` are already readonly at the type level.
 */
export function schemaToEffect(input: JSONSchema, options?: GenerateOptions) {
  /** The root name when the document has none, or when its title would shadow the import. */
  const EFFECT_ROOT_FALLBACK = `${DEFAULT_ROOT_NAME}_`

  // Every schema a reference reaches is a top-level definition, and a polymorphic base
  // and its subtypes do not refer to each other in a loop.
  const prepared = withPolymorphicBases(hoistNestedRefs(sanitizeSchema(input)))
  const exportType = options?.exportType ?? true
  const baseOptions = emitOptionsOf(options)
  const codeExtensionsPresent =
    baseOptions.unsafeCodeExtensions && findCodeExtensionKeysInSchema(prepared).length > 0
  const toName = schemaConstNamer(baseOptions.openapi)
  // A root or a definition named `Schema` would collide with `import { Schema } from 'effect'`.
  const pascalTitle = rootNameOf(prepared, toName, EFFECT_ROOT_FALLBACK)
  const rootNameOfDocument = pascalTitle === DEFAULT_ROOT_NAME ? EFFECT_ROOT_FALLBACK : pascalTitle
  // A definition that refers to the whole document names the root as a definition (#560).
  const schema = baseOptions.openapi
    ? prepared
    : withRootDefinition(prepared, rootNameOfDocument, toName)
  const plan = planDocument(schema, rootNameOfDocument, toName, DEFAULT_ROOT_NAME)
  const definitions = definitionsOf(baseOptions, plan.definitions)
  const { rootName, constNames } = plan
  const constNameOf = schemaConstNamer(baseOptions.openapi, constNames)
  const emitOptions = {
    ...baseOptions,
    constNames,
    ...(definitions !== undefined && { definitions }),
  }
  // Each definition with the names declared from it on: a reference to one of those is
  // read through `Schema.suspend`, and every other is the `const` declared before it.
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
          : effect(def, name, true, {
              ...(index === plan.nonRootNames.length
                ? emitOptions
                : definitionEmitOptions(emitOptions)),
              cyclicRefs: new Set(names.slice(index)),
            }),
    }
  })
  // A schema read in its own initializer needs its type written out (TS7022): the `const`
  // that reads another through `Schema.suspend` and the one it reads are annotated with the
  // types the module exports for them. An OpenAPI component's cycle is the host's to close
  // and to type.
  const annotated = new Set(
    baseOptions.openapi
      ? []
      : declarations.flatMap(({ name, code }) => {
          const read = [...(code ?? '').matchAll(/Schema\.suspend\(\(\) => ([\w$]+)\)/gu)].map(
            ([, target]) => target ?? name,
          )
          return read.length === 0 ? [] : [name, ...read]
        }),
  )
  const typeOf = (name: string) =>
    annotated.has(name) ? schemaTypeName(name) : `typeof ${name}.Type`
  // `Schema.Schema<T>` constrains only the decoded `Type`, which is what the written-out
  // type describes and what the exported type reads, while `Schema.Codec<T>` would also pin
  // `Encoded` to `T` and reject any field carrying a decoding default or other
  // transformation.
  const definitionsCode = declarations.slice(0, -1).map(({ key, name, def, code }) => {
    if (def === undefined || code === undefined) return missingDefinitionComment(key)
    return annotated.has(name)
      ? `type ${schemaTypeName(name)} = ${type(def, rootName, typeOf, constNames)}\n\nconst ${name}: Schema.Schema<${schemaTypeName(name)}> = ${code}`
      : `const ${name} = ${code}`
  })
  const rootCode = declarations.at(-1)?.code ?? 'Schema.Unknown'
  const rootType = schemaTypeName(rootName)
  const schemaDefsCode = definitionsCode.join('\n\n')
  const rootExport = annotated.has(rootName)
    ? `${exportType ? 'export ' : ''}type ${rootType} = ${type(plan.root, rootName, typeOf, constNames)}\n\nexport const ${rootName}: Schema.Schema<${rootType}> = ${rootCode}`
    : `export const ${rootName} = ${rootCode}`

  // `Effect` backs decoding defaults, `SchemaGetter` / `SchemaIssue` an intersection that
  // decodes every member, and `SchemaTransformation` the string case/boolean conversions;
  // import each only when one is emitted.
  const emitted = `${schemaDefsCode}\n${rootExport}`
  const modules = [
    ...(/(?<![\w.])Effect\./u.test(emitted) ? ['Effect'] : []),
    'Schema',
    ...(emitted.includes('SchemaGetter.') ? ['SchemaGetter'] : []),
    ...(emitted.includes('SchemaIssue.') ? ['SchemaIssue'] : []),
    ...(emitted.includes('SchemaTransformation.') ? ['SchemaTransformation'] : []),
  ]

  return [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    shadowedWireMemberComments(schema, emitOptions).join('\n'),
    `import { ${modules.join(', ')} } from "effect"`,
    schemaDefsCode,
    rootExport,
    ...(exportType && !annotated.has(rootName)
      ? [`export type ${rootType} = typeof ${rootName}.Type`]
      : []),
  ]
    .filter(Boolean)
    .join('\n\n')
}
