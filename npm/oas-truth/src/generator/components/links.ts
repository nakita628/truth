import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration } from './declaration.js'

export function makeLinksDeclarations(components: Components, options?: ComponentCodeOptions) {
  return entriesWithIdentifiers(components.links ?? {}).map(([name, link, ident]) =>
    makeValueDeclaration(name, ident, 'Link', valueToCode(link), options),
  )
}

export function makeLinksCode(components: Components, readonly: boolean) {
  return joinDeclarations(makeLinksDeclarations(components, { readonly }), {
    trailingNewline: true,
  })
}
