import {
  DEFAULT_ROOT_NAME,
  NON_IDENTIFIER_CHARACTER_PATTERN,
  OPENAPI_COMPONENT_SUFFIX_MAP,
} from '../constants/index.js'
import { isValidIdentifier } from '../guard/index.js'
import { encodeNonAscii } from '../utils/index.js'
import { decodePointerToken } from './pointer.js'

/**
 * Convert string to PascalCase (first character uppercase).
 *
 * When the input contains characters that are not valid in a TypeScript
 * identifier (whitespace, dots, slashes, etc.) the input is routed through
 * {@link toIdentifierPascalCase} so the generated variable name remains
 * parseable. Hyphens and underscores are preserved, which tells `user-name`
 * from `userName`: `schemaNamer` makes a name with a hyphen an identifier.
 *
 * @example
 * ```ts
 * toPascalCase('animal')                     // 'Animal'
 * toPascalCase('userProfile')                // 'UserProfile'
 * toPascalCase('Self-Referencing Entities')  // 'SelfReferencingEntities'
 * ```
 */
export function toPascalCase(name: string) {
  if (NON_IDENTIFIER_CHARACTER_PATTERN.test(name)) return toIdentifierPascalCase(name)
  return name.charAt(0).toUpperCase() + name.slice(1)
}

/**
 * Convert string to a valid PascalCase identifier.
 *
 * Splits by non-alphanumeric characters and capitalizes each segment.
 * Handles hyphens, underscores, dots, spaces, leading numbers, and non-ASCII characters.
 *
 * @example
 * ```ts
 * toIdentifierPascalCase('user-name')   // 'UserName'
 * toIdentifierPascalCase('hello_world') // 'HelloWorld'
 * toIdentifierPascalCase('123value')    // '_123Value'
 * toIdentifierPascalCase('user')        // 'User'
 * ```
 */
export function toIdentifierPascalCase(name: string) {
  const parts = encodeNonAscii(name)
    .split(/[^a-zA-Z0-9]+/u)
    .filter(Boolean)
  if (parts.length === 0) return DEFAULT_ROOT_NAME
  const result = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join('')
  if (/^[0-9]/u.test(result)) {
    const prefixed = `_${result}`
    return prefixed.replace(
      /([0-9])([a-z])/u,
      (_, digit, letter: string) => `${digit}${letter.toUpperCase()}`,
    )
  }
  return result
}

/**
 * Resolve an OpenAPI $ref string to a variable name with the appropriate suffix
 *
 * @example
 * ```ts
 * resolveOpenAPIRef('#/components/schemas/User')      // 'UserSchema'
 * resolveOpenAPIRef('#/components/parameters/UserId') // 'UserIdParamsSchema'
 * resolveOpenAPIRef('#/definitions/Address')          // null
 * ```
 */
export function resolveOpenAPIRef($ref: string) {
  for (const { prefix, suffix } of OPENAPI_COMPONENT_SUFFIX_MAP) {
    if ($ref.startsWith(prefix)) {
      const rawName = decodePointerToken($ref.slice(prefix.length))
      return toIdentifierPascalCase(rawName) + suffix
    }
  }
  return null
}

/**
 * Encode a property key safely for object literal output.
 * Bare identifiers stay unquoted; everything else is JSON-encoded.
 *
 * @example
 * ```ts
 * makeSafeKey('foo')      // 'foo'
 * makeSafeKey('foo-bar')  // '"foo-bar"'
 * makeSafeKey('123')      // '"123"'
 * ```
 */
export function makeSafeKey(key: string) {
  return isValidIdentifier(key) ? key : JSON.stringify(key)
}

/**
 * A key in an object literal in value position: `makeSafeKey`, but `__proto__` is a computed
 * key. A plain `__proto__:` (quoted or not) sets the literal's prototype instead of an own
 * property.
 */
export function makeOwnKey(key: string) {
  return key === '__proto__' ? '["__proto__"]' : makeSafeKey(key)
}
