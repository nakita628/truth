import type { ComponentAdapter } from '../../adapter/index.js'
import {
  prepareInlineSchema,
  definitionsOption,
  schemaIdentifiersOf,
} from '../../helper/discriminator.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName, isRecord } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { declarationParts, joinDeclarations } from './declaration.js'

export function makeMediaTypesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { mediaTypes } = components
  if (!mediaTypes) return []
  const identifiers =
    options?.identifiers ??
    (components.schemas === undefined ? undefined : schemaIdentifiersOf(components.schemas))
  return entriesWithIdentifiers(mediaTypes).flatMap(([name, media, ident]) => {
    if ('$ref' in media && media.$ref) return []
    if (!('schema' in media) || !isRecord(media.schema)) return []
    const varName = `${ident}MediaTypeSchema`
    const { expression: raw, leading } = declarationParts(
      adapter,
      prepareInlineSchema(
        media.schema,
        components.schemas,
        identifiers,
        `components.mediaTypes.${name}`,
      ),
      undefined,
      definitionsOption(components.schemas, identifiers),
    )
    const expr = adapter.wrapSchema ? adapter.wrapSchema(raw, 'media-type') : raw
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

export function makeMediaTypesCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes?: boolean,
) {
  return joinDeclarations(
    makeMediaTypesDeclarations(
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
