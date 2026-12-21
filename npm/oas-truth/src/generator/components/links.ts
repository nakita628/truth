import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { Components } from '../../openapi/index.js'
import { declarationFileName } from '../../utils/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations } from './declaration.js'

export function makeLinksDeclarations(components: Components, options?: ComponentCodeOptions) {
  const { links } = components
  if (!links) return []
  const asConst = options?.readonly === true ? ' as const' : ''
  return entriesWithIdentifiers(links).map(([name, link, ident]) => {
    const varName = `${ident}Link`
    return {
      name,
      varName,
      fileName: declarationFileName(ident),
      code: `export const ${varName}=${valueToCode(link)}${asConst}`,
    }
  })
}

export function makeLinksCode(components: Components, readonly: boolean) {
  return joinDeclarations(makeLinksDeclarations(components, { readonly }), {
    trailingNewline: true,
  })
}
