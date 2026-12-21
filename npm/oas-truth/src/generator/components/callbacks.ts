import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import { makeSchemaReplacements } from '../../helper/schema-replacements.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makeCallbacksDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  const { callbacks } = components
  if (!callbacks) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(callbacks).flatMap(([name, callback, ident]) => {
    if ('$ref' in callback && typeof callback.$ref === 'string') return []
    const varName = `${ident}Callback`
    const replacements = makeSchemaReplacements(callback, adapter, {
      label: `components.callbacks.${name}`,
      slot: 'response-content',
      isNamed: true,
      ...(options?.identifiers && { identifiers: options.identifiers }),
      ...(components.schemas && { schemas: components.schemas }),
      ...(components.mediaTypes && { mediaTypes: components.mediaTypes }),
    })
    return [
      {
        name,
        varName,
        fileName: declarationFileName(ident),
        code: `export const ${varName}=${valueToCode(callback, replacements, options?.identifiers)}${asConst}`,
      },
    ]
  })
}

export function makeCallbacksCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeCallbacksDeclarations(components, adapter, { readonly }))
}
