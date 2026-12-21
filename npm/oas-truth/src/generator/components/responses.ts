import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import { resolveReference } from '../../helper/reference.js'
import { isResponse, RESPONSE_KIND } from '../../helper/response.js'
import { makeSchemaReplacements } from '../../helper/schema-replacements.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makeResponsesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { responses } = components
  if (!responses) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(responses).flatMap(([name, entry, ident]) => {
    // An entry may be a Reference Object to another one, with a description of its own: it
    // is declared as the response it names, under its own name and with that description
    // (#657). One that names no response here is left out.
    const resolved = resolveReference(entry, { components }, isResponse, RESPONSE_KIND)
    if (!resolved.ok) return []
    const response = resolved.value
    const varName = `${ident}Response`
    const replacements = makeSchemaReplacements(response, adapter, {
      label: `components.responses.${name}`,
      slot: 'response-content',
      ...(options?.identifiers && { identifiers: options.identifiers }),
      ...(components.schemas && { schemas: components.schemas }),
      ...(components.mediaTypes && { mediaTypes: components.mediaTypes }),
    })
    return [
      {
        name,
        varName,
        fileName: declarationFileName(ident),
        code: `export const ${varName}=${valueToCode(response, replacements, options?.identifiers)}${asConst}`,
      },
    ]
  })
}

export function makeResponsesCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeResponsesDeclarations(components, adapter, { readonly }))
}
