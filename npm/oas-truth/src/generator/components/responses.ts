import type { ComponentAdapter } from '../../adapter/index.js'
import { entriesWithIdentifiers } from '../../helper/naming.js'
import { resolveReference } from '../../helper/reference.js'
import { isResponse, RESPONSE_KIND } from '../../helper/response.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration, slottedCode } from './declaration.js'

export function makeResponsesDeclarations(
  components: Components,
  adapter: ComponentAdapter,
  options?: ComponentCodeOptions,
) {
  return entriesWithIdentifiers(components.responses ?? {}).flatMap(([name, entry, ident]) => {
    // An entry may be a Reference Object to another one, with a description of its own: it
    // is declared as the response it names, under its own name and with that description
    // (#657). One that names no response here is left out.
    const resolved = resolveReference(entry, { components }, isResponse, RESPONSE_KIND)
    if (!resolved.ok) return []
    const code = slottedCode(resolved.value, adapter, components, options, {
      label: `components.responses.${name}`,
      slot: 'response-content',
    })
    return [makeValueDeclaration(name, ident, 'Response', code, options)]
  })
}

export function makeResponsesCode(
  components: Components,
  adapter: ComponentAdapter,
  readonly: boolean,
) {
  return joinDeclarations(makeResponsesDeclarations(components, adapter, { readonly }))
}
