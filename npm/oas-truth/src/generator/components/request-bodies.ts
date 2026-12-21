import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration, slottedCode } from './declaration.js'

export function makeRequestBodiesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesWithIdentifiers(components.requestBodies ?? {}).map(([name, body, ident]) => {
    const code = slottedCode(body, adapter, components, options, {
      label: `components.requestBodies.${name}`,
      slot: 'request-content',
    })
    return makeValueDeclaration(name, ident, 'RequestBody', code, options)
  })
}

export function makeRequestBodiesCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeRequestBodiesDeclarations(components, adapter, { readonly }))
}
