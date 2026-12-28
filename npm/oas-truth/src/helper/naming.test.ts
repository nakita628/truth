import { describe, expect, it } from 'vite-plus/test'

import {
  entriesWithIdentifiers,
  makeSchemaIdentifiers,
  makeSchemaVarName,
  schemaRefToName,
} from './naming.js'

describe('schemaRefToName', () => {
  it('extracts the last segment', () => {
    expect(schemaRefToName('#/components/schemas/User')).toBe('User')
  })
  it('decodes percent-encoding', () => {
    expect(schemaRefToName('#/components/schemas/User%20Name')).toBe('User Name')
  })
  it('reads ~1 and ~0 as / and ~', () => {
    expect(schemaRefToName('#/components/schemas/pets~1m~0n')).toBe('pets/m~n')
  })
  it('returns an empty string for empty input', () => {
    expect(schemaRefToName('')).toBe('')
  })
  it('returns an empty string for a trailing slash', () => {
    expect(schemaRefToName('/')).toBe('')
  })
  it('keeps dots in the segment', () => {
    expect(schemaRefToName('#/components/schemas/Foo.Bar')).toBe('Foo.Bar')
  })
})

describe('makeSchemaIdentifiers', () => {
  it('suffixes later colliders and keeps distinct keys', () => {
    expect([...makeSchemaIdentifiers({ user: {}, User: {}, 'user-profile': {} })]).toStrictEqual([
      ['user', 'User'],
      ['User', 'User2'],
      ['user-profile', 'UserProfile'],
    ])
  })
})

describe('makeSchemaVarName', () => {
  it('resolves a schemas $ref to a schema identifier', () => {
    expect(makeSchemaVarName('#/components/schemas/User')).toBe('UserSchema')
  })

  it('uses the collision map for a later collider', () => {
    expect(makeSchemaVarName('#/components/schemas/User', new Map([['User', 'User2']]))).toBe(
      'User2Schema',
    )
  })
  it('decodes and identifier-cases a percent-encoded ref', () => {
    expect(makeSchemaVarName('#/components/schemas/User%20Name')).toBe('UserNameSchema')
  })
  it('reads the key ~1 and ~0 spell, and its identifier in the collision map', () => {
    const ref = '#/components/schemas/pets~1dog'
    expect(makeSchemaVarName(ref)).toBe('PetsDogSchema')
    expect(makeSchemaVarName(ref, new Map([['pets/dog', 'PetsDog2']]))).toBe('PetsDog2Schema')
  })
  it('returns undefined for a non-schema ref', () => {
    expect(makeSchemaVarName('#/components/responses/X')).toBeUndefined()
  })
  it('returns undefined for an unrelated string', () => {
    expect(makeSchemaVarName('User')).toBeUndefined()
  })
})

describe('critical identifier edge cases', () => {
  it('schemaRefToName falls back to raw on malformed percent-encoding (no throw)', () => {
    expect(() => schemaRefToName('#/components/schemas/%ZZ')).not.toThrow()
    expect(schemaRefToName('#/components/schemas/%ZZ')).toBe('%ZZ')
  })

  it('makeSchemaVarName survives a malformed percent-encoded ref', () => {
    expect(() => makeSchemaVarName('#/components/schemas/%ZZ')).not.toThrow()
    expect(makeSchemaVarName('#/components/schemas/%ZZ')).toBe('ZZSchema')
  })

  it('makeSchemaVarName names no variable for a pointer into a component (#681)', () => {
    expect(makeSchemaVarName('#/components/schemas/a/b')).toBeUndefined()
  })
})

describe('entriesWithIdentifiers', () => {
  it('gives each entry the identifier makeSchemaIdentifiers gives its key', () => {
    expect(entriesWithIdentifiers({ id: 1, Id: 2, 'user-id': 3 })).toStrictEqual([
      ['id', 1, 'Id'],
      ['Id', 2, 'Id2'],
      ['user-id', 3, 'UserId'],
    ])
  })
})
