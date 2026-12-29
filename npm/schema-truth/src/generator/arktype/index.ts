import { UNSAFE_GENERATED_MARKER } from '../../constants/index.js'
import { isArktypeScopeThunk } from '../../guard/index.js'
import {
  cyclicDefinitionNames,
  definitionEmitOptions,
  definitionsOf,
  emitOptionsOf,
  findCodeExtensionKeysInSchema,
  hasRootSelfReference,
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
  issueMessageExpression,
} from '../../helper/index.js'
import type { EmitOptions, GenerateOptions } from '../../options/index.js'
import type { JSONSchema } from '../../parser/index.js'
import { arktype } from './schema/index.js'

/**
 * A whole JSON Schema document as an ArkType module. A document with definitions becomes
 * a `scope({...}).export()` so members can name one another; one without is a bare
 * `type(...)` export.
 */
export function schemaToArktype(input: JSONSchema, options?: GenerateOptions) {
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
  const comments = [
    ...(codeExtensionsPresent ? [UNSAFE_GENERATED_MARKER] : []),
    shadowedWireMemberComments(schema, emitOptions).join('\n'),
  ].filter(Boolean)
  const typeExport = exportType
    ? [`export type ${schemaTypeName(rootName)} = typeof ${rootName}.infer`]
    : []

  // Only a scope can name the root inside it (#726).
  const isRootCyclic = hasRootSelfReference(schema)
  if (plan.hasDefinitions || isRootCyclic) {
    // A readonly object in a scope is a thunk (`() => $.type({...}).readonly()`), and so is a
    // branded one. The thunk of a schema that reaches itself, a definition or the root (#726),
    // resolves itself again while it is parsed, and the first use overflows the stack, so such
    // a schema is written without the two. Both change the inferred type only; what the schema
    // accepts is the same (#323).
    const cyclic = cyclicDefinitionNames(schema)
    const recursiveEntry = (
      definition: JSONSchema,
      name: string,
      entryOptions: EmitOptions = emitOptions,
    ) => {
      const { 'x-readonly': _readonly, 'x-brand': _brand, ...rest } = definition
      return arktype(rest, name, true, { ...entryOptions, readonly: false })
    }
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
      const pc = constNameOf(name)
      // The root's own definition is the root, and reads the root's text.
      const entryOptions = plan.nonRootNames.includes(name)
        ? definitionEmitOptions(emitOptions)
        : emitOptions
      const entry = cyclic.has(name)
        ? recursiveEntry(def, pc, entryOptions)
        : arktype(def, pc, true, entryOptions)
      // TypeScript infers an entry that is a thunk from `$`, and `$` from its entries, so the
      // scope is `any` as soon as another entry names this one (TS7022). As a member of a tuple
      // the thunk keeps its type, and a union with `never` takes what the thunk takes (#727).
      return `${pc}:${isArktypeScopeThunk(entry) ? `[${entry},"|","never"]` : entry}`
    })

    const rootEntry = isRootCyclic
      ? recursiveEntry(schema, rootName)
      : arktype(schema, rootName, true, emitOptions)
    const scopeEntries =
      plan.rootDefinition === undefined ? [...defEntries, `${rootName}:${rootEntry}`] : defEntries

    // Entries may call `type(...)` — `arktypeWrap` reaches for it whenever a
    // bare definition needs a method such as `.describe()` — or read `type.errors`
    // in a wire union, so the import has to carry it alongside `scope`.
    // A callback that checks a value against a definition reaches it through the scope.
    const entries = scopeEntries.join(',')
    const scopeBody = entries.includes('$.type(')
      ? `const $ = scope({${entries}})\n\nconst types = $.export()`
      : `const types = scope({${entries}}).export()`
    const usesType = /(?<![\w$.])type[(.]/u.test(scopeBody)
    return [
      ...comments,
      `import { scope${usesType ? ', type' : ''} } from "arktype"`,
      scopeBody,
      `export const ${rootName} = types.${rootName}`,
      ...typeExport,
    ].join('\n\n')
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
    const wrapped = `type('unknown').narrow((data, ctx) => {const result = ${innerName}(data); if (result instanceof type.errors) {for (const issue of result) ctx.reject({ message: ${msgExpr}, path: issue.path }); return false;} return true;})`
    return [
      ...comments,
      `import { type } from "arktype"`,
      `const ${innerName} = ${rootExpr}`,
      `export const ${rootName} = ${wrapped}`,
      ...(exportType
        ? [`export type ${schemaTypeName(rootName)} = typeof ${innerName}.infer`]
        : []),
    ].join('\n\n')
  }

  return [
    ...comments,
    `import { type } from "arktype"`,
    `export const ${rootName} = ${rootExpr}`,
    ...typeExport,
  ].join('\n\n')
}
