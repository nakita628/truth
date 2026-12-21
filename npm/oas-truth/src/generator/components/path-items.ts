import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration, slottedCode } from './declaration.js'

export function makePathItemsDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesWithIdentifiers(components.pathItems ?? {}).map(([name, pathItem, ident]) => {
    const code = slottedCode(pathItem, adapter, components, options, {
      label: `components.pathItems.${name}`,
      slot: 'response-content',
    })
    return makeValueDeclaration(name, ident, 'PathItem', code, options)
  })
}

export function makePathItemsCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makePathItemsDeclarations(components, adapter, { readonly }))
}
