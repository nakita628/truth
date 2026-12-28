import { DEFINITION_REF_PREFIXES } from '../constants/index.js'
import { decodePointerToken } from './pointer.js'

/**
 * The definition a `$ref` names and the prefix it is written under (`#/$defs/`,
 * `#/definitions/`, `#/components/schemas/`); `undefined` for a `$ref` that names none, a
 * pointer into a definition included. The name is read as {@link decodePointerToken} reads it.
 */
export function definitionRef(ref: string) {
  for (const prefix of DEFINITION_REF_PREFIXES) {
    if (!ref.startsWith(prefix)) continue
    const rest = ref.slice(prefix.length)
    return rest === '' || rest.includes('/')
      ? undefined
      : { prefix, name: decodePointerToken(rest) }
  }
  return undefined
}
