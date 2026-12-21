import { UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import {
  cyclicDefinitionNames,
  definitionsOf,
  emitOptionsOf,
  findCodeExtensionKeysInSchema,
  hoistNestedRefs,
  joinParts,
  missingDefinitionComment,
  planDocument,
  rootNameOf,
  sanitizeSchema,
  schemaNamer,
  shadowedWireMemberComments,
  withPolymorphicBases,
  withRootDefinition,
  issueMessageExpression,
} from '../../helper/index.js'
import type { GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { arktype } from './schema/index.js'

/**
 * A JSON Schema document as the parts of an ArkType module: what `schemaToArktype` joins. A
 * caller that writes a module of its own takes the root's expression and declares it itself.
 * A document with definitions declares a `scope({...}).export()` so members can name one
 * another, and its root is the member read from it; one without is a bare `type(...)`.
 */
export function schemaToArktypeParts(input: JSONSchema, options?: GenerateOptions) {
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
  const comments = [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    shadowedWireMemberComments(schema, emitOptions).join('\n'),
  ].filter(Boolean)
  const { rootName } = plan
  const typeExport = exportType && { type: `export type ${rootName} = typeof ${rootName}.infer` }

  if (plan.hasDefinitions) {
    // A readonly object in a scope is a thunk (`() => $.type({...}).readonly()`). The thunk
    // of a definition that reaches itself resolves itself again while it is parsed, and
    // the first use overflows the stack, so such a definition is left as it is written.
    // `.readonly()` changes the inferred type only; what the schema accepts is the same (#323).
    const cyclic = cyclicDefinitionNames(schema)
    const mutableOptions = { ...emitOptions, readonly: false }
    // A union its own members reach again is written ahead of the other entries. ArkType
    // resolves a scope's entries in the order they are written, and when it comes to such a
    // cycle through a member first, it does not check what the later members hold the union
    // to: `{ K0: { children: "Node[]" }, K1: { children: "Node[]" }, Node: "K0 | K1" }` takes
    // `children: [5]` in a `K1` (arktype 2.2.10). Coming to it through the union, it checks
    // every member. The order of the entries means nothing else.
    const isCyclicUnion = (name: string) => {
      const def = plan.definitions[name]
      return cyclic.has(name) && (def?.oneOf !== undefined || def?.anyOf !== undefined)
    }
    const defEntries = [
      ...plan.orderedNames.filter(isCyclicUnion),
      ...plan.orderedNames.filter((name) => !isCyclicUnion(name)),
    ].map((name) => {
      const def = plan.definitions[name]
      if (def === undefined) return missingDefinitionComment(name)
      const pc = toName(name)
      return `${pc}:${arktype(def, pc, true, cyclic.has(name) ? mutableOptions : emitOptions)}`
    })

    const scopeEntries =
      plan.rootDefinition === undefined
        ? [...defEntries, `${rootName}:${arktype(schema, rootName, true, emitOptions)}`]
        : defEntries

    // Entries may call `type(...)` — `arktypeWrap` reaches for it whenever a
    // bare definition needs a method such as `.describe()` — or read `type.errors`
    // in a wire union, so the import has to carry it alongside `scope`.
    // A callback that checks a value against a definition reaches it through the scope.
    const entries = scopeEntries.join(',')
    const scopeBody = entries.includes('$.type(')
      ? `const $ = scope({${entries}})\n\nconst types = $.export()`
      : `const types = scope({${entries}}).export()`
    const usesType = /(?<![\w$.])type[(.]/u.test(scopeBody)
    const expression = `types.${rootName}`
    return {
      comments,
      imports: `import { scope${usesType ? ', type' : ''} } from "arktype"`,
      declarations: [scopeBody],
      declaration: `export const ${rootName} = ${expression}`,
      expression,
      ...typeExport,
    }
  }

  const rootSchema = arktype(schema, rootName, false, emitOptions)

  const rootExpr = rootSchema.startsWith('type(')
    ? rootSchema
    : rootSchema.startsWith('"')
      ? `type(${rootSchema})`
      : rootSchema

  // x-allOf-message at the root: emit a sibling `${rootName}Inner` const so
  // the strict schema retains type inference, then wrap with `.narrow()` to
  // override sub-issue messages while preserving paths.
  const allOfMessage = schema.allOf && schema['x-allOf-message']
  if (allOfMessage) {
    const innerName = `${rootName}Inner`
    const msgExpr = issueMessageExpression(allOfMessage)
    const expression = `type('unknown').narrow((data, ctx) => {const result = ${innerName}(data); if (result instanceof type.errors) {for (const issue of result) ctx.reject({ message: ${msgExpr}, path: issue.path }); return false;} return true;})`
    return {
      comments,
      imports: `import { type } from "arktype"`,
      declarations: [`const ${innerName} = ${rootExpr}`],
      declaration: `export const ${rootName} = ${expression}`,
      expression,
      ...(exportType && { type: `export type ${rootName} = typeof ${innerName}.infer` }),
    }
  }

  return {
    comments,
    imports: `import { type } from "arktype"`,
    declarations: [],
    declaration: `export const ${rootName} = ${rootExpr}`,
    expression: rootExpr,
    ...typeExport,
  }
}

/**
 * A whole JSON Schema document as an ArkType module. A document with definitions becomes
 * a `scope({...}).export()` so members can name one another; one without is a bare
 * `type(...)` export.
 */
export function schemaToArktype(input: JSONSchema, options?: GenerateOptions) {
  return joinParts(schemaToArktypeParts(input, options))
}
