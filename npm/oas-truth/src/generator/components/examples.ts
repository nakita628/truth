import { entriesWithIdentifiers } from '../../helper/naming.js'
import { valueToCode } from '../../helper/ref-resolver.js'
import type { Components } from '../../openapi/index.js'
import type { ComponentCodeOptions } from './declaration.js'
import { joinDeclarations, makeValueDeclaration } from './declaration.js'

export function makeExamplesDeclarations(components: Components, options?: ComponentCodeOptions) {
  return entriesWithIdentifiers(components.examples ?? {}).map(([name, example, ident]) =>
    makeValueDeclaration(name, ident, 'Example', valueToCode(example), options),
  )
}

export function makeExamplesCode(components: Components, readonly: boolean) {
  return joinDeclarations(makeExamplesDeclarations(components, { readonly }), {
    trailingNewline: true,
  })
}
