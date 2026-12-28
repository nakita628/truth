import { describe, expect, it } from 'vite-plus/test'

import { definitionRef } from './definition-ref.js'

describe('definitionRef', () => {
  it.each<[string, { readonly prefix: string; readonly name: string } | undefined]>([
    ['#/$defs/User', { prefix: '#/$defs/', name: 'User' }],
    ['#/definitions/User', { prefix: '#/definitions/', name: 'User' }],
    ['#/components/schemas/User', { prefix: '#/components/schemas/', name: 'User' }],
    // A name is written percent-encoded in a `$ref` (RFC 6901 §6), and read decoded.
    ['#/$defs/My%20Pet', { prefix: '#/$defs/', name: 'My Pet' }],
    ['#/$defs/%E4%B8%AD%E6%96%87', { prefix: '#/$defs/', name: '中文' }],
    // A name writes `/` as `~1` and `~` as `~0` (RFC 6901 §4).
    ['#/$defs/pets~1dog', { prefix: '#/$defs/', name: 'pets/dog' }],
    ['#/definitions/m~01n', { prefix: '#/definitions/', name: 'm~1n' }],
    // A sequence that is no encoding is read as it is written, and nothing throws.
    ['#/$defs/100%', { prefix: '#/$defs/', name: '100%' }],
    ['#/$defs/%ZZ', { prefix: '#/$defs/', name: '%ZZ' }],
    // No definition: the container itself, a pointer into a definition, any other `$ref`.
    ['#/$defs/', undefined],
    ['#/$defs/User/properties/name', undefined],
    ['#', undefined],
    ['#User', undefined],
    ['#/properties/user', undefined],
    ['other.json#/$defs/User', undefined],
  ])('%s', (ref, expected) => {
    expect(definitionRef(ref)).toStrictEqual(expected)
  })
})
