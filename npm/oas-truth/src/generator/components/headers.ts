import type { ComponentAdapter } from '../../adapter/index.js'
import { contentSchema } from '../../helper/content.js'
import {
  prepareInlineSchema,
  definitionsOption,
  schemaIdentifiersOf,
} from '../../helper/discriminator.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName, isRecord, toIdentifierPascalCase } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { declarationParts, joinDeclarations } from './declaration.js'

export function makeHeadersDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { headers } = components
  if (!headers) return []
  const identifiers =
    options?.identifiers ??
    (components.schemas === undefined ? undefined : schemaIdentifiersOf(components.schemas))
  return Object.entries(headers).flatMap(([name, header]) => {
    // A header given by `content` holds the schema of its one media type, and its text is
    // serialized as that media type (JSON parsed before the check).
    const content =
      'schema' in header && isRecord(header.schema)
        ? undefined
        : 'content' in header && adapter.readsContentType === true
          ? contentSchema(header.content, components.mediaTypes)
          : undefined
    const schema = 'schema' in header && isRecord(header.schema) ? header.schema : content?.schema
    if (schema === undefined) return []
    const ident = toIdentifierPascalCase(name)
    const varName = `${ident}HeaderSchema`
    const { expression: raw, leading } = declarationParts(
      adapter,
      prepareInlineSchema(schema, components.schemas, identifiers, `components.headers.${name}`),
      undefined,
      {
        ...(content !== undefined && { contentType: content.mediaType }),
        ...definitionsOption(components.schemas, identifiers),
      },
    )
    const expr = adapter.wrapSchema ? adapter.wrapSchema(raw, 'header') : raw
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

export function makeHeadersCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes?: boolean,
) {
  return joinDeclarations(
    makeHeadersDeclarations(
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
