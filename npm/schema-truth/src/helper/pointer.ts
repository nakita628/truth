import { safeDecode } from '../utils/index.js'

/**
 * The name a token of a `$ref`'s JSON Pointer writes: percent-decoded (RFC 6901 §6), then with
 * `~1` read as `/` and `~0` as `~` (§4). In that order `~01` is the name `~1`.
 */
export function decodePointerToken(token: string) {
  return safeDecode(token).replaceAll('~1', '/').replaceAll('~0', '~')
}

/** The token a `$ref` writes `name` as, which {@link decodePointerToken} reads back. */
export function encodePointerToken(name: string) {
  return encodeURIComponent(name.replaceAll('~', '~0').replaceAll('/', '~1'))
}
