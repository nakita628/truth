import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration } from './declaration.js'

export function makeSecuritySchemesDeclarations(
  components: Components,
  options?: ComponentCodeOptions,
) {
  return entriesWithIdentifiers(components.securitySchemes ?? {}).map(([name, scheme, ident]) =>
    makeValueDeclaration(name, ident, 'SecurityScheme', valueToCode(scheme), options),
  )
}

export function makeSecuritySchemesCode(components: Components, readonly: boolean) {
  return joinDeclarations(makeSecuritySchemesDeclarations(components, { readonly }), {
    trailingNewline: true,
  })
}
