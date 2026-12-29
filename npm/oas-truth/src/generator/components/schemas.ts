import { GLOBAL_TYPE_NAMES, WEB_GLOBAL_TYPE_NAMES, toIdentifierPascalCase } from 'schema-truth'

import type { ComponentAdapter } from '../../adapter/index.js'
import { directionSchemas } from '../../helper/direction.js'
import {
  componentSchemaKey,
  definitionsOption,
  isSchema,
  mapSchema,
  mappingTargetKey,
  pinOwnDiscriminatorValues,
  pinRenamedMemberValues,
  readSchemas,
  rewriteCollisionRef,
  rewriteMappingTargets,
  rewriteRef,
} from '../../helper/discriminator.js'
import { analyzeSchemas, collectSchemaRefs, makeCyclicType } from '../../helper/graph.js'
import { wrapReferences } from '../../helper/identifiers.js'
import { entriesWithIdentifiers, makeSchemaIdentifiers } from '../../helper/naming.js'
import { isParameter, PARAMETER_KIND } from '../../helper/parameter.js'
import { resolveReference } from '../../helper/reference.js'
import { isResponse, RESPONSE_KIND } from '../../helper/response.js'
import type { Components, Schema } from '../../openapi/index.js'
import { claimName, declarationFileName, isRecord } from '../../utils/index.js'
import { declarationParts } from './declaration.js'

export type SchemasOptions = {
  readonly exportTypes?: boolean
  readonly readonly?: boolean
  /**
   * Shape of the TS7022 helper type. `'library'` (default) matches what the
   * validator infers, so `v.GenericSchema<Helper>` / `Schema.Codec<Helper, unknown>`
   * type-check under `exactOptionalPropertyTypes`. `'literal'` is the
   * Zod-shaped `prop?: T` form for every library.
   */
  readonly cyclicTypeStyle?: 'library' | 'literal'
  /**
   * Host hook around each declaration expression — e.g. hono-openapi ref
   * registration. Applied after cycle handling. Wins over `ref`.
   */
  readonly wrapDeclaration?: (expr: string, name: string) => string
  /**
   * Register the OpenAPI key on each declaration. TypeBox puts it in the
   * outermost builder options via schema-truth; the other libraries use
   * `adapter.withRef` (an outer wrap). A bare identifier is left unchanged.
   */
  readonly ref?: boolean
  /**
   * The document's components, whose other kinds' constants the type of a schema keeps apart from:
   * a response, a request body, an example, a link, a callback, a path item or a security scheme
   * (`ErrorResponse` of the response `Error`), so a host that writes each kind to a module of its
   * own can re-export them together (#851). `makeSchemasCode` passes the components it is given.
   */
  readonly components?: Components
}

export type SchemaDeclaration = {
  readonly name: string
  readonly varName: string
  /**
   * The type declared beside `varName`, which `exportTypes` exports: the key (`User`), or the
   * key with `Type` after it where the library's import, a global type of TypeScript's library,
   * another schema's constant or the constant of another kind (`components`) has that name
   * (`CompileType`, `RecordType`, `FooSchemaType`, `ErrorResponseType`), with a number when that
   * is taken too. A host that writes one file per schema imports the type under this name (#846).
   */
  readonly typeName: string
  readonly fileName: string
  /**
   * The library import this declaration needs when written to its own file.
   * An Arktype cycle that is only `scope({...}).export().Member` gets
   * `import { scope } from 'arktype'`, and `type` too when its code calls it; a
   * non-cyclic file imports `type` only when it calls it, and is `''` (no import) when it
   * calls neither, such as a `$ref` alias.
   */
  readonly importLine: string
  readonly code: string
  /**
   * For a member of a cycle whose container the members can share (Arktype): the
   * container, declared once as `name`, and this declaration selecting its member from it.
   * `code` builds the whole container for this member alone, which a file of its own needs;
   * a module holding every member would build it once per member (#561).
   */
  readonly shared?: {
    readonly name: string
    readonly container: string
    readonly code: string
  }
}

/**
 * `readonly` as the declarative `x-readonly` extension on every object and array,
 * which schema-truth turns into each library's readonly form.
 */
function markReadonly(schema: Schema) {
  return mapSchema(schema, (node) => {
    const types = new Set<unknown>([node.type].flat())
    return types.has('object') || types.has('array') ? { ...node, 'x-readonly': true } : node
  })
}

/**
 * TypeBox and Arktype cannot express a cycle with standalone `const`s: the group
 * becomes one `Type.Cyclic(...)` / `scope(...)` container and each member selects
 * its entry. schema-truth builds the container from a `$defs` document.
 */
function makeCyclicContainer(
  varName: string,
  group: readonly string[],
  schemas: { readonly [k: string]: Schema },
  identifiers: ReadonlyMap<string, string>,
  adapter: ComponentAdapter,
  ref?: string,
) {
  const groupIdentifiers = new Map(group.map((name) => [name, identifiers.get(name) ?? name]))
  const localRef = (key: string) => {
    const groupIdent = groupIdentifiers.get(key)
    return groupIdent === undefined ? undefined : `#/$defs/${groupIdent}Schema`
  }
  const keyByLocalRef = new Map(group.map((name) => [localRef(name), name]))
  const memberKey = (member: Schema) =>
    member.$ref === undefined ? undefined : keyByLocalRef.get(member.$ref)
  /**
   * A member localized to `#/$defs/<Ident>Schema` would take that name as its implicit
   * discriminator value, so the schema name is pinned in the mapping, and mapping targets
   * that point into the cycle follow the members to their local refs.
   */
  const localizeDiscriminator = (node: Schema) => {
    const { discriminator } = node
    if (discriminator?.propertyName === undefined) return node
    // The document is not sanitized yet, so a mapping target may not be a string.
    const mapping = Object.entries(discriminator.mapping ?? {}).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    )
    const mapped = new Set(mapping.map(([, target]) => mappingTargetKey(target)))
    // A mapping key is an explicit value, resolvable here or not (a reference into another
    // document): it is never replaced by an implicit one spelled the same (#150).
    const taken = new Set(mapping.map(([value]) => value))
    const implicit = [...(node.oneOf ?? []), ...(node.anyOf ?? [])].flatMap((member) => {
      const key = memberKey(member)
      return key === undefined || mapped.has(key) || taken.has(key)
        ? []
        : [[key, member.$ref] as const]
    })
    // A member whose schema name another schema already holds as a mapping key has no
    // value of its own: wrapped in `allOf`, it is no `$ref` the discriminator can name, so
    // the local `#/$defs/<Ident>Schema` name never becomes its value (#74).
    const dropConstraint = (members: readonly Schema[] | undefined) =>
      members?.map((member) => {
        const key = memberKey(member)
        return key !== undefined && !mapped.has(key) && taken.has(key)
          ? { allOf: [member] }
          : member
      })
    const oneOf = dropConstraint(node.oneOf)
    const anyOf = dropConstraint(node.anyOf)
    const isDropped =
      oneOf?.some((member, index) => member !== node.oneOf?.[index]) === true ||
      anyOf?.some((member, index) => member !== node.anyOf?.[index]) === true
    const localized = mapping.map(([value, target]) => {
      const key = mappingTargetKey(target)
      return [value, (key === undefined ? undefined : localRef(key)) ?? target] as const
    })
    const isUnchanged =
      implicit.length === 0 &&
      !isDropped &&
      localized.every(([, target], index) => target === mapping[index]?.[1])
    if (isUnchanged) return node
    const members: [string, unknown][] = []
    if (oneOf !== undefined) members.push(['oneOf', oneOf])
    if (anyOf !== undefined) members.push(['anyOf', anyOf])
    const local = Object.fromEntries([
      ...Object.entries(node),
      ...members,
      [
        'discriminator',
        { ...discriminator, mapping: Object.fromEntries([...localized, ...implicit]) },
      ],
    ])
    return isSchema(local) ? local : node
  }
  // A node's discriminator is localized whether or not a `$ref` sits beside it (OAS 3.1),
  // and a mapping target left outside the cycle follows a collision rename.
  const localize = (node: Schema) => {
    const discriminated = rewriteMappingTargets(localizeDiscriminator(node), identifiers)
    const key = discriminated.$ref ? componentSchemaKey(discriminated.$ref) : undefined
    if (key === undefined) return discriminated
    const groupIdent = groupIdentifiers.get(key)
    if (groupIdent !== undefined) {
      const local = Object.fromEntries([
        ...Object.entries(discriminated),
        ['$ref', `#/$defs/${groupIdent}Schema`],
      ])
      return isSchema(local) ? local : discriminated
    }
    // The mapping is already renamed above; renaming it again would chain the renames.
    return rewriteRef(discriminated, identifiers)
  }
  const $defs = Object.fromEntries(
    group.map((name) => [
      `${groupIdentifiers.get(name)}Schema`,
      mapSchema(schemas[name] ?? {}, localize),
    ]),
  )
  return declarationParts(adapter, { title: varName, $defs }, undefined, {
    ...(ref !== undefined && { ref }),
    ...definitionsOption(schemas, identifiers),
  })
}

/**
 * The import line a schemas file needs. `cyclic` is true when this file (or
 * the bundled document) contains an Arktype `scope` / TypeBox container
 * cycle — split files that are only `scope({...}).export().Member` still
 * have to import `scope`. `code` is the code the line serves, so an Effect
 * file imports every module it names.
 */
export function schemaImportLine(
  adapter: ComponentAdapter,
  options?: SchemasOptions,
  cyclic = false,
  code?: string,
) {
  const exportTypes = options?.exportTypes === true
  if (!cyclic && !exportTypes && code === undefined) return adapter.renderImport()
  return adapter.renderImport({
    ...(cyclic && { cyclic: true }),
    ...(exportTypes && { exportTypes: true }),
    ...(code !== undefined && { code }),
  })
}

/**
 * The name of the type exported beside each component, by its key. It is the component's
 * identifier (`User`), unless the library's import takes that name, it is a global type of
 * TypeScript's library or of the web platform, which the type would hide in the module
 * (`Record`, #846; `Response`, #849), the constant of another kind has it (`ErrorResponse` of
 * the response `Error`, #851), or another component's constant has it (`FooSchema` beside the
 * `FooSchema` of `Foo`, #842): then `Type` goes after it, with a number when that is taken too,
 * so every declaration has a name of its own.
 */
function makeTypeNames(identifiers: ReadonlyMap<string, string>, reserved: readonly string[]) {
  const constants = new Set([...identifiers.values()].map((ident) => `${ident}Schema`))
  const taken = new Set([...identifiers.values(), ...constants, ...reserved])
  return [...identifiers].reduce((acc, [key, ident]) => {
    if (!reserved.includes(ident) && !constants.has(ident)) return acc.set(key, ident)
    const typeName = claimName(`${ident}Type`, taken)
    taken.add(typeName)
    return acc.set(key, typeName)
  }, new Map<string, string>())
}

/**
 * The constants one kind declares for `entries`, named from the identifier of each and `suffix`
 * as its builder names them, leaving out an entry `isDeclared` says the builder leaves out.
 */
function declaredNames<T>(
  entries: { readonly [k: string]: T } | undefined,
  suffix: string,
  isDeclared: (entry: T) => boolean = () => true,
) {
  return entriesWithIdentifiers(entries ?? {}).flatMap(([, entry, ident]) =>
    isDeclared(entry) ? [`${ident}${suffix}`] : [],
  )
}

/**
 * The constants the other kinds of `components` are declared as, each named as its builder names
 * it (`ErrorResponse` of the response `Error`, `UserParamsSchema` of the parameter `User`). An
 * entry its builder leaves out declares nothing: a callback or a media type that is a reference,
 * a response or a parameter that names none, and a header or a media type with no schema. A
 * parameter, a header and a media type are schemas, whose constant ends in `Schema` as a schema's
 * does: one that a schema's name spells (`UserParams`) has that schema's constant too, which a
 * type of another name leaves as it is, so the document has to name one of them otherwise (#856).
 */
function otherKindNames(components: Components | undefined) {
  if (components === undefined) return []
  return [
    ...declaredNames(components.securitySchemes, 'SecurityScheme'),
    ...declaredNames(components.requestBodies, 'RequestBody'),
    ...declaredNames(
      components.responses,
      'Response',
      (entry) => resolveReference(entry, { components }, isResponse, RESPONSE_KIND).ok,
    ),
    ...declaredNames(components.examples, 'Example'),
    ...declaredNames(components.links, 'Link'),
    ...declaredNames(
      components.callbacks,
      'Callback',
      (entry: unknown) => !(isRecord(entry) && typeof entry.$ref === 'string'),
    ),
    ...declaredNames(components.pathItems, 'PathItem'),
    ...declaredNames(components.parameters, 'ParamsSchema', (entry) => {
      const resolved = resolveReference(entry, { components }, isParameter, PARAMETER_KIND)
      return resolved.ok && (resolved.value.schema !== undefined || 'content' in resolved.value)
    }),
    ...declaredNames(
      components.headers,
      'HeaderSchema',
      (entry: unknown) => isRecord(entry) && (isRecord(entry.schema) || 'content' in entry),
    ),
    ...declaredNames(
      components.mediaTypes,
      'MediaTypeSchema',
      (entry: unknown) =>
        isRecord(entry) && typeof entry.$ref !== 'string' && isRecord(entry.schema),
    ),
  ]
}

/**
 * One `export const <X>Schema=...` declaration per `components.schemas` entry,
 * in dependency-first order. Only references inside a `$ref` cycle are lazy
 * (and their declarations get the annotation TypeScript needs); every other
 * reference is a plain identifier, declared earlier. An entry a request or a response reads
 * otherwise has a declaration for that too, after them (`PetRequestSchema`): the slots of the
 * other kinds name it.
 */
export function makeSchemaDeclarations(
  components: { readonly [k: string]: Schema },
  adapter: ComponentAdapter,
  options?: SchemasOptions,
) {
  const schemas = directionSchemas(components)
  const identifiers = makeSchemaIdentifiers(schemas)
  // A recursion the document holds as an object is a reference from here on, and a pointer
  // into a component is the part it points at: the graph below follows the part (#681).
  const held = readSchemas(schemas)
  const pinned = Object.fromEntries(
    Object.entries(held).map(([name, schema]) => [
      name,
      mapSchema(schema, (node) =>
        pinRenamedMemberValues(pinOwnDiscriminatorValues(node, held), identifiers),
      ),
    ]),
  )
  const prepared = Object.fromEntries(
    Object.entries(pinned).map(([name, schema]) => [
      name,
      options?.readonly === true ? markReadonly(schema) : schema,
    ]),
  )
  const { order, cycles } = analyzeSchemas(pinned)
  const reserved = [
    ...(adapter.reservedTypeNames ?? []),
    ...GLOBAL_TYPE_NAMES,
    ...WEB_GLOBAL_TYPE_NAMES,
    ...otherKindNames(options?.components),
  ]
  const typeNames = makeTypeNames(identifiers, reserved)
  const taken = new Set([
    ...identifiers.values(),
    ...[...identifiers.values()].map((ident) => `${ident}Schema`),
    ...typeNames.values(),
    ...reserved,
  ])
  const style = options?.cyclicTypeStyle === 'literal' ? {} : (adapter.cyclicTypeStyle ?? {})
  const declarationRef = options?.ref === true
  // The shared container of each cycle, by its first member in declaration order.
  const sharedContainers = new Map<string, { readonly name: string; readonly expression: string }>()
  return order.map((name): SchemaDeclaration => {
    const original = prepared[name] ?? {}
    // The cyclic type reads each `$ref` by its component key (a self reference against
    // `name`, a peer through `identifiers`), so it takes the schema before the rename (#149).
    const schema = mapSchema(original, (node) => rewriteCollisionRef(node, identifiers))
    const ident = identifiers.get(name) ?? toIdentifierPascalCase(name)
    const varName = `${ident}Schema`
    const exportedName = typeNames.get(name) ?? ident
    const group = cycles.get(name)
    const arktypeReadonly = adapter.renderCyclic !== undefined && options?.readonly === true
    const hostRef = declarationRef ? name : undefined
    const container =
      group && adapter.wrapLazy === undefined
        ? makeCyclicContainer(
            varName,
            group,
            arktypeReadonly ? pinned : prepared,
            identifiers,
            adapter,
            adapter.withRef === undefined ? hostRef : undefined,
          )
        : undefined
    const peers = group ?? []
    const externals =
      container === undefined
        ? []
        : [...new Set(peers.flatMap((peer) => collectSchemaRefs(held[peer])))].flatMap((ref) =>
            peers.includes(ref) || !identifiers.has(ref) ? [] : [`${identifiers.get(ref)}Schema`],
          )
    const rendered =
      container === undefined
        ? undefined
        : (adapter.renderCyclic?.(varName, container.expression, externals) ?? container.expression)
    const member = rendered && arktypeReadonly ? `${rendered}.readonly()` : rendered
    // Every member of a cycle builds the same container, so in one module the members
    // select theirs from one declared once. A member whose container differs keeps its own.
    const groupKey = peers.toSorted().join('\n')
    // A cycle of one member has nothing to share.
    const ownContainer =
      container === undefined || peers.length < 2
        ? undefined
        : adapter.renderCyclicContainer?.(container.expression, externals)
    const sharedContainer =
      ownContainer === undefined
        ? undefined
        : (sharedContainers.get(groupKey) ??
          sharedContainers
            .set(groupKey, { name: claimName(`${ident}Cycle`, taken), expression: ownContainer })
            .get(groupKey))
    if (sharedContainer !== undefined) taken.add(sharedContainer.name)
    const sharedMember =
      sharedContainer === undefined || sharedContainer.expression !== ownContainer
        ? undefined
        : `${sharedContainer.name}.${varName}${arktypeReadonly ? '.readonly()' : ''}`
    const parts =
      container === undefined
        ? declarationParts(
            adapter,
            // A boolean schema takes no title, and the library reads it as it is (#682).
            isSchema(schema) ? { ...schema, title: varName } : schema,
            undefined,
            {
              ...(adapter.withRef === undefined && hostRef !== undefined && { ref: hostRef }),
              // A value beside a `$ref` is read against the component it names (#216).
              ...definitionsOption(schemas, identifiers),
            },
          )
        : undefined
    const expression = member ?? parts?.expression ?? ''
    const comments = container?.comments ?? parts?.comments
    const leading = comments && comments.length > 0 ? `${comments.join('\n')}\n` : ''
    const valueOf = (written: string) => {
      const body = adapter.wrapLazy
        ? wrapReferences(
            written,
            new Set((group ?? []).map((peer) => `${identifiers.get(peer)}Schema`)),
            adapter.wrapLazy,
          )
        : written
      return options?.wrapDeclaration
        ? options.wrapDeclaration(body, name)
        : hostRef !== undefined && adapter.withRef
          ? adapter.withRef(body, name)
          : body
    }
    const value = valueOf(expression)
    // The type a cycle's annotation names is the one the module exports for the schema.
    const helper = group && adapter.cyclicAnnotation ? exportedName : undefined
    const inputInfer = adapter.cyclicInputInfer
    const renderHelper = (
      typeName: string,
      inferRef: (varName: string) => string,
      defaultSide?: 'input' | 'output',
    ) =>
      `${makeCyclicType(name, typeName, original, (ref) => inferRef(`${identifiers.get(ref) ?? toIdentifierPascalCase(ref)}Schema`), options?.readonly === true, { ...style, ...(defaultSide && { defaultSide }) })}\n\n`
    // A peer is read as the type its `const` infers.
    const outputDef = helper
      ? renderHelper(
          helper,
          (peer) => adapter.renderTypeInfer(peer, peer).replace(`export type ${peer}=`, ''),
          inputInfer ? 'output' : undefined,
        )
      : ''
    const exportTypes = options?.exportTypes === true
    // Self-only cycles without a default can reuse the output helper.
    const inputHelper =
      helper && inputInfer && renderHelper(helper, inputInfer, 'input') !== outputDef
        ? claimName(`${ident}Input`, taken)
        : undefined
    const annotationText = helper ? adapter.cyclicAnnotation?.(helper, inputHelper) : undefined
    // Keep the helper only when the annotation names it; otherwise it is unused.
    const usesHelper = helper !== undefined && annotationText?.includes(helper) === true
    const usesInput = inputHelper !== undefined && annotationText?.includes(inputHelper) === true
    if (inputHelper && usesInput) taken.add(inputHelper)
    const typeDef =
      (usesHelper ? `${exportTypes ? 'export ' : ''}${outputDef}` : '') +
      (inputHelper && usesInput && inputInfer ? renderHelper(inputHelper, inputInfer, 'input') : '')
    const annotation = annotationText === undefined ? '' : `:${annotationText}`
    // A type written out for the annotation is the one exported.
    const typeExport =
      exportTypes && !usesHelper ? `\n\n${adapter.renderTypeInfer(varName, exportedName)}` : ''
    const containerCycle = group !== undefined && adapter.wrapLazy === undefined
    const codeOf = (written: string) =>
      `${typeDef}${leading}export const ${varName}${annotation}=${written}${typeExport}`
    const code = codeOf(value)
    const fileName = declarationFileName(ident)
    const importLine = schemaImportLine(adapter, options, containerCycle, code)
    if (sharedContainer === undefined || sharedMember === undefined) {
      return { name, varName, typeName: exportedName, fileName, importLine, code }
    }
    const shared = {
      name: sharedContainer.name,
      container: `const ${sharedContainer.name}=${sharedContainer.expression}`,
      code: codeOf(valueOf(sharedMember)),
    }
    return { name, varName, typeName: exportedName, fileName, importLine, code, shared }
  })
}

/**
 * The import line and every `components.schemas` declaration, in dependency
 * order. Returns `''` when schemas are missing or empty.
 */
export function makeSchemasCode(
  components: Components,
  adapter: ComponentAdapter,
  options?: SchemasOptions,
) {
  const { schemas } = components
  if (!schemas) return ''
  const declarations = makeSchemaDeclarations(schemas, adapter, { ...options, components })
  if (declarations.length === 0) return ''
  const cyclic = declarations.some(
    (declaration) =>
      declaration.importLine !== schemaImportLine(adapter, options, false, declaration.code),
  )
  // The members of a cycle select theirs from one container, declared ahead of the first.
  const declared = new Set<string>()
  const code = declarations
    .flatMap(({ code: own, shared }) => {
      if (shared === undefined) return [own]
      if (declared.has(shared.name)) return [shared.code]
      declared.add(shared.name)
      return [shared.container, shared.code]
    })
    .join(';')
  const imports = schemaImportLine(adapter, options, cyclic, code)
  return imports === '' ? `${code}\n` : `${imports}\n\n${code}\n`
}
