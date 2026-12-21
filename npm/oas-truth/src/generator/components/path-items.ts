import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import { makeSchemaReplacements } from '../../helper/schema-replacements.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makePathItemsDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { pathItems } = components
  if (!pathItems) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(pathItems).map(([name, pathItem, ident]) => {
    const varName = `${ident}PathItem`
    const replacements = makeSchemaReplacements(pathItem, adapter, {
      label: `components.pathItems.${name}`,
      slot: 'response-content',
      ...(options?.identifiers && { identifiers: options.identifiers }),
      ...(components.schemas && { schemas: components.schemas }),
      ...(components.mediaTypes && { mediaTypes: components.mediaTypes }),
    })
    return {
      name,
      varName,
      fileName: declarationFileName(ident),
      code: `export const ${varName}=${valueToCode(pathItem, replacements, options?.identifiers)}${asConst}`,
    }
  })
}

export function makePathItemsCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makePathItemsDeclarations(components, adapter, { readonly }))
}
