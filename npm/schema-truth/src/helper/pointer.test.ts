import { describe, expect, it } from 'vite-plus/test'

import { decodePointerToken, encodePointerToken } from './pointer.js'

describe('decodePointerToken and encodePointerToken', () => {
  it.each<[string, string]>([
    ['User', 'User'],
    ['My%20Pet', 'My Pet'],
    ['pets~1dog', 'pets/dog'],
    ['m~0n', 'm~n'],
    // `~1` is read before `~0`, so the name holds `~1`, and no slash.
    ['m~01n', 'm~1n'],
    ['m~1~0n', 'm/~n'],
    ['100%25', '100%'],
  ])('%s names %s', (token, name) => {
    expect(decodePointerToken(token)).toBe(name)
    expect(encodePointerToken(name)).toBe(token)
  })

  it.each<[string, string]>([
    ['pets%7E1dog', 'pets/dog'],
    ['a%2Fb', 'a/b'],
    // Neither an encoding nor an escape: read as it is written.
    ['100%', '100%'],
    ['m~n', 'm~n'],
  ])('%s is read as %s', (token, name) => {
    expect(decodePointerToken(token)).toBe(name)
  })
})
