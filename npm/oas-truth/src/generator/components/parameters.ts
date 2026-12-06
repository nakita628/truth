import type { ComponentAdapter } from '../../adapter/index.js'
import { isParamStyle } from '../../adapter/index.js'
import { prepareInlineSchema } from '../../helper/discriminator.js'
import type { Components } from '../../openapi/index.js'
import {
  declarationFileName,
  toIdentifierPascalCase,
  makeSchemaIdentifiers,
} from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { contentSchema, joinDeclarations } from './declaration.js'

export function makeParametersDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { parameters } = components
  if (!parameters) return []
  const identifiers =
    options?.identifiers ??
    (components.schemas === undefined ? undefined : makeSchemaIdentifiers(components.schemas))
  return Object.entries(parameters).flatMap(([name, param]) => {
    // A parameter given by `content` holds the schema of its one media type, and its text is
    // serialized as that media type (JSON parsed before the check).
    const content = param.schema ? undefined : contentSchema(param.content)
    const schema = param.schema ?? content?.schema
    if (schema === undefined) return []
    const ident = toIdentifierPascalCase(name)
    const varName = `${ident}ParamsSchema`
    const raw = adapter.toExpression(
      prepareInlineSchema(schema, components.schemas, identifiers),
      param.in,
      {
        ...(param.style !== undefined && isParamStyle(param.style) && { style: param.style }),
        ...(param.explode !== undefined && { explode: param.explode }),
        ...(param.allowEmptyValue !== undefined && { allowEmptyValue: param.allowEmptyValue }),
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
        code: `export const ${varName}=${expr}${typeExport}`,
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
