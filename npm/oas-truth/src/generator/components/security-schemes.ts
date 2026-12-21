import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makeSecuritySchemesDeclarations(
  components: Components,
  options?: ComponentCodeOptions,
) {
  const { securitySchemes } = components
  if (!securitySchemes) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(securitySchemes).map(([name, scheme, ident]) => {
    const varName = `${ident}SecurityScheme`
    return {
      name,
      varName,
      fileName: declarationFileName(ident),
      code: `export const ${varName}=${valueToCode(scheme)}${asConst}`,
    }
  })
}

export function makeSecuritySchemesCode(components: Components, readonly: boolean) {
  return joinDeclarations(makeSecuritySchemesDeclarations(components, { readonly }), {
    trailingNewline: true,
  })
}
