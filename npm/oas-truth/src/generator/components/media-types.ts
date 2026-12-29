import type { ComponentAdapter } from '../../adapter/index.js'
import { prepareInlineSchema, definitionsOption } from '../../helper/discriminator.js'
import { entriesApartFromSchemas } from '../../helper/naming.js'
import type { Components } from '../../openapi/index.js'
import { isRecord } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import {
  declarationParts,
  joinDeclarations,
  makeSchemaDeclaration,
  schemaIdentifierNames,
} from './declaration.js'

export function makeMediaTypesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesApartFromSchemas(
    components.mediaTypes ?? {},
    'MediaType',
    schemaIdentifierNames(components, options),
  ).flatMap(([name, media, ident]) => {
    if ('$ref' in media && media.$ref) return []
    if (!('schema' in media) || !isRecord(media.schema)) return []
    const parts = declarationParts(
      adapter,
      prepareInlineSchema(media.schema, components.schemas, options?.identifiers),
      undefined,
      definitionsOption(components.schemas, options?.identifiers),
    )
    return [
      makeSchemaDeclaration(
        adapter,
        { name, ident, suffix: 'MediaTypeSchema', slot: 'media-type' },
        parts,
        options,
      ),
    ]
  })
}

export function makeMediaTypesCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes = false,
) {
  return joinDeclarations(makeMediaTypesDeclarations(components, adapter, { exportTypes }), {
    trailingNewline: true,
    importLine: (code) => adapter.renderImport({ code }),
  })
}
