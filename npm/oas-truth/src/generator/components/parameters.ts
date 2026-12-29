import type { ComponentAdapter } from '../../adapter/index.js'
import { isParamStyle } from '../../adapter/index.js'
import { contentSchema } from '../../helper/content.js'
import { directionSchema, directionSchemas } from '../../helper/direction.js'
import {
  prepareInlineSchema,
  definitionsOption,
  inlineWireReferences,
} from '../../helper/discriminator.js'
import { entriesApartFromSchemas } from '../../helper/naming.js'
import { isParameter, PARAMETER_KIND } from '../../helper/parameter.js'
import { resolveReference } from '../../helper/reference.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import {
  declarationParts,
  joinDeclarations,
  makeSchemaDeclaration,
  schemaIdentifierNames,
} from './declaration.js'

export function makeParametersDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const schemas = components.schemas && directionSchemas(components.schemas)
  return entriesApartFromSchemas(
    components.parameters ?? {},
    'Params',
    schemaIdentifierNames(components, options),
  ).flatMap(([name, entry, ident]) => {
    // An entry may be a Reference Object to another one, with a description of its own: it
    // is declared as the parameter it names, under its own name (#642). One that names no
    // parameter here is left out, as an entry with no schema is.
    const resolved = resolveReference(entry, { components }, isParameter, PARAMETER_KIND)
    if (!resolved.ok) return []
    const param = resolved.value
    // A parameter given by `content` holds the schema of its one media type, and its text is
    // serialized as that media type (JSON parsed before the check).
    const content =
      param.schema !== undefined || adapter.readsContentType !== true
        ? undefined
        : contentSchema(param.content, components.mediaTypes)
    const given = param.schema ?? content?.schema
    if (given === undefined) return []
    // A parameter is sent with a request.
    const schema = typeof given === 'boolean' ? given : directionSchema(given, 'request', schemas)
    const parts = declarationParts(
      adapter,
      // A boolean schema holds nothing to prepare.
      typeof schema === 'boolean'
        ? schema
        : prepareInlineSchema(
            // A parameter given by `schema` is text on the wire, so a component it refers to is
            // read as text too; one given by `content` is parsed first, and stays a reference.
            content === undefined ? inlineWireReferences(schema, schemas) : schema,
            schemas,
            options?.identifiers,
          ),
      param.in,
      {
        // `style` and `explode` do not apply to a parameter given by `content`.
        ...(content === undefined &&
          param.style !== undefined &&
          isParamStyle(param.style) && { style: param.style }),
        ...(content === undefined && param.explode !== undefined && { explode: param.explode }),
        ...(param.allowEmptyValue !== undefined && { allowEmptyValue: param.allowEmptyValue }),
        ...definitionsOption(schemas, options?.identifiers),
        ...(content !== undefined && { contentType: content.mediaType }),
      },
    )
    return [
      makeSchemaDeclaration(
        adapter,
        { name, ident, suffix: 'ParamsSchema', slot: 'parameter' },
        parts,
        options,
      ),
    ]
  })
}

export function makeParametersCode(
  components: Components,
  adapter: ComponentAdapter,
  exportTypes = false,
) {
  return joinDeclarations(makeParametersDeclarations(components, adapter, { exportTypes }), {
    trailingNewline: true,
    importLine: (code) => adapter.renderImport({ code }),
  })
}
