import type { ComponentAdapter } from '../../adapter/index.js'
import { contentSchema } from '../../helper/content.js'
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

export function makeHeadersDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesApartFromSchemas(
    components.headers ?? {},
    'Header',
    schemaIdentifierNames(components, options),
  ).flatMap(([name, header, ident]) => {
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
    const parts = declarationParts(
      adapter,
      prepareInlineSchema(schema, components.schemas, options?.identifiers),
      undefined,
      {
        ...(content !== undefined && { contentType: content.mediaType }),
        ...definitionsOption(components.schemas, options?.identifiers),
      },
    )
    return [
      makeSchemaDeclaration(
        adapter,
        { name, ident, suffix: 'HeaderSchema', slot: 'header' },
        parts,
        options,
      ),
    ]
  })
}

export function makeHeadersCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes = false,
) {
  return joinDeclarations(makeHeadersDeclarations(components, adapter, { exportTypes }), {
    trailingNewline: true,
    importLine: (code) => adapter.renderImport({ code }),
  })
}
