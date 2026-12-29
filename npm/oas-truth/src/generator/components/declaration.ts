import type {
  ComponentAdapter,
  ParamIn,
  SchemaSlot,
  ToExpressionOptions,
} from '../../adapter/index.js'
import { directionSchemas } from '../../helper/direction.js'
import { makeSchemaIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { SchemaReplacementsOptions } from '../../helper/schema-replacements.js'
import { makeSchemaReplacements } from '../../helper/schema-replacements.js'
import type { Components, Schema } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'

export type ComponentDeclaration = {
  readonly name: string
  readonly varName: string
  readonly fileName: string
  readonly code: string
}

export type ComponentCodeOptions = {
  readonly exportTypes?: boolean
  readonly readonly?: boolean
  readonly identifiers?: ReadonlyMap<string, string>
}

/**
 * The identifiers `components.schemas` are declared by: the caller's collision map, or the one
 * `makeSchemaDeclarations` names the schemas by (#856).
 */
export function schemaIdentifierNames(
  components: Components,
  options: ComponentCodeOptions | undefined,
) {
  const identifiers =
    options?.identifiers ??
    makeSchemaIdentifiers(components.schemas ? directionSchemas(components.schemas) : {})
  return [...identifiers.values()]
}

/**
 * Join declaration bodies the way `make<Kind>Code` already does: `;` between
 * entries, no `import ` line. `trailingNewline` matches examples / links /
 * security-schemes / parameters / headers. `importLine` is built from the joined code, so
 * it imports what the declarations name.
 */
export function joinDeclarations(
  declarations: readonly ComponentDeclaration[],
  options?: {
    readonly trailingNewline?: boolean
    readonly importLine?: (code: string) => string
  },
) {
  if (declarations.length === 0) return ''
  const body = declarations.map((declaration) => declaration.code).join(';')
  const text = options?.trailingNewline === true ? `${body}\n` : body
  const importLine = options?.importLine?.(body)
  return importLine === undefined || importLine === '' ? text : `${importLine}\n\n${text}`
}

/**
 * The declaration of a component that is data: `export const <Ident><suffix>=<code>`, `as
 * const` with `readonly`, under the name the component has in the document and in the file
 * named after its identifier.
 */
export function makeValueDeclaration(
  name: string,
  ident: string,
  suffix: string,
  code: string,
  options: ComponentCodeOptions | undefined,
) {
  const varName = `${ident}${suffix}`
  const asConst = options?.readonly === true ? ' as const' : ''
  return {
    name,
    varName,
    fileName: declarationFileName(ident),
    code: `export const ${varName}=${code}${asConst}`,
  }
}

/**
 * The declaration of a component that is a schema (a parameter, a header, a media type):
 * `export const <Ident><suffix>=<expression>` under the comment lines schema-truth wrote for
 * it, the host's `wrapSchema` applied for its slot, and the inferred type after it when types
 * are exported.
 */
export function makeSchemaDeclaration(
  adapter: ComponentAdapter,
  declared: {
    readonly name: string
    readonly ident: string
    readonly suffix: string
    readonly slot: SchemaSlot
  },
  parts: { readonly expression: string; readonly leading: string },
  options: ComponentCodeOptions | undefined,
) {
  const varName = `${declared.ident}${declared.suffix}`
  const expression = adapter.wrapSchema
    ? adapter.wrapSchema(parts.expression, declared.slot)
    : parts.expression
  // The type is named as the `const` is, without `Schema` after it (`UserParams`).
  const typeName = `${declared.ident}${declared.suffix.replace(/Schema$/u, '')}`
  const typeExport =
    options?.exportTypes === true ? `\n\n${adapter.renderTypeInfer(varName, typeName)}` : ''
  return {
    name: declared.name,
    varName,
    fileName: declarationFileName(declared.ident),
    code: `${parts.leading}export const ${varName}=${expression}${typeExport}`,
  }
}

/**
 * `value` as code, with every schema slot under it replaced by the adapter's expression: what
 * a component that holds slots (a response, a request body, a path item, a callback) is
 * declared as. A slot and a nested `$ref` read the caller's collision map and the document's
 * schemas and media types.
 */
export function slottedCode(
  value: unknown,
  adapter: ComponentAdapter,
  components: Components,
  options: ComponentCodeOptions | undefined,
  slot: Pick<SchemaReplacementsOptions, 'slot' | 'isNamed'>,
) {
  const replacements = makeSchemaReplacements(value, adapter, {
    ...slot,
    ...(options?.identifiers && { identifiers: options.identifiers }),
    ...(components.schemas && { schemas: components.schemas }),
    ...(components.mediaTypes && { mediaTypes: components.mediaTypes }),
  })
  return valueToCode(value, replacements, options?.identifiers)
}

/**
 * The adapter's expression for a declaration, with the comment lines schema-truth wrote for
 * it (a wire enum member no text reads as, TypeBox's `not` marker) as the text to put above
 * the declaration: every component kind carries them, not schemas alone (#408).
 */
export function declarationParts(
  adapter: ComponentAdapter,
  schema: Schema | boolean,
  paramIn?: ParamIn,
  options?: ToExpressionOptions,
) {
  const parts = adapter.toExpressionParts?.(schema, paramIn, options) ?? {
    expression: adapter.toExpression(schema, paramIn, options),
    comments: [],
  }
  return {
    ...parts,
    leading: parts.comments.length > 0 ? `${parts.comments.join('\n')}\n` : '',
  }
}
