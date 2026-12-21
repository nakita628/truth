import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration, slottedCode } from './declaration.js'

export function makeCallbacksDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesWithIdentifiers(components.callbacks ?? {}).flatMap(([name, callback, ident]) => {
    if ('$ref' in callback && typeof callback.$ref === 'string') return []
    const code = slottedCode(callback, adapter, components, options, {
      label: `components.callbacks.${name}`,
      slot: 'response-content',
      isNamed: true,
    })
    return [makeValueDeclaration(name, ident, 'Callback', code, options)]
  })
}

export function makeCallbacksCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeCallbacksDeclarations(components, adapter, { readonly }))
}
