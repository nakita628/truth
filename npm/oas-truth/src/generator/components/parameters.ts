import type { ComponentAdapter } from '../../adapter/index.js'
import { isParamStyle } from '../../adapter/index.js'
import { contentSchema } from '../../helper/content.js'
import {
  prepareInlineSchema,
  definitionsOption,
  inlineWireReferences,
  schemaIdentifiersOf,
} from '../../helper/discriminator.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName, toIdentifierPascalCase } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { declarationParts, joinDeclarations } from './declaration.js'

export function makeParametersDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { parameters } = components
  if (!parameters) return []
  const identifiers =
    options?.identifiers ??
    (components.schemas === undefined ? undefined : schemaIdentifiersOf(components.schemas))
  return Object.entries(parameters).flatMap(([name, param]) => {
    // A parameter given by `content` holds the schema of its one media type, and its text is
    // serialized as that media type (JSON parsed before the check).
    const content =
      param.schema || adapter.readsContentType !== true
        ? undefined
        : contentSchema(param.content, components.mediaTypes)
    const schema = param.schema ?? content?.schema
    if (schema === undefined) return []
    const ident = toIdentifierPascalCase(name)
    const varName = `${ident}ParamsSchema`
    const { expression: raw, leading } = declarationParts(
      adapter,
      prepareInlineSchema(
        // A parameter given by `schema` is text on the wire, so a component it refers to is
        // read as text too; one given by `content` is parsed first, and stays a reference.
        content === undefined ? inlineWireReferences(schema, components.schemas) : schema,
        components.schemas,
        identifiers,
        `components.parameters.${name}`,
      ),
      param.in,
      {
        // `style` and `explode` do not apply to a parameter given by `content`.
        ...(content === undefined &&
          param.style !== undefined &&
          isParamStyle(param.style) && { style: param.style }),
        ...(content === undefined && param.explode !== undefined && { explode: param.explode }),
        ...(param.allowEmptyValue !== undefined && { allowEmptyValue: param.allowEmptyValue }),
        ...definitionsOption(components.schemas, identifiers),
        ...(content !== undefined && { contentType: content.mediaType }),
      },
    )
    const expr = adapter.wrapSchema ? adapter.wrapSchema(raw, 'parameter') : raw
    const typeExport =
      options?.exportTypes === true ? `\n\n${adapter.renderTypeInfer(varName)}` : ''
    return [
      {
        name,
        varName,
        fileName: declarationFileName(ident),
        code: `${leading}export const ${varName}=${expr}${typeExport}`,
      },
    ]
  })
}

export function makeParametersCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes?: boolean,
) {
  return joinDeclarations(
    makeParametersDeclarations(
      components,
      adapter,
      exportTypes === true ? { exportTypes: true } : undefined,
    ),
    {
      trailingNewline: true,
      importLine: (code) => adapter.renderImport({ code }),
    },
  )
}
