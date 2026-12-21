import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import { makeSchemaReplacements } from '../../helper/schema-replacements.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makeRequestBodiesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { requestBodies } = components
  if (!requestBodies) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(requestBodies).map(([name, body, ident]) => {
    const varName = `${ident}RequestBody`
    const replacements = makeSchemaReplacements(body, adapter, {
      label: `components.requestBodies.${name}`,
      slot: 'request-content',
      ...(options?.identifiers && { identifiers: options.identifiers }),
      ...(components.schemas && { schemas: components.schemas }),
      ...(components.mediaTypes && { mediaTypes: components.mediaTypes }),
    })
    return {
      name,
      varName,
      fileName: declarationFileName(ident),
      code: `export const ${varName}=${valueToCode(body, replacements, options?.identifiers)}${asConst}`,
    }
  })
}

export function makeRequestBodiesCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeRequestBodiesDeclarations(components, adapter, { readonly }))
}
