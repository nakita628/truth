import { DEFAULT_ROOT_NAME } from '../../../constants/index.js'
import { schemaTypeName } from '../../../helper/document.js'
import { typeDeclaration } from '../../../helper/type.js'
import type { JSONSchema } from '../../../parser/index.js'

/**
 * The TypeScript type declared beside a recursive Effect schema: its decoded `Type`, whose
 * arrays and properties are `readonly` as `Schema.Struct` and `Schema.Array` decode them.
 */
export function type(
  schema: JSONSchema | undefined,
  rootName: string = DEFAULT_ROOT_NAME,
  // The type a `const` is read as: the one written out beside it, unless said here.
  refType: (constName: string) => string = schemaTypeName,
  constNames?: ReadonlyMap<string, string>,
) {
  return typeDeclaration(
    schema,
    {
      inferRoot: refType,
      refType,
      constNames,
      readonly: true,
    },
    rootName,
  )
}
