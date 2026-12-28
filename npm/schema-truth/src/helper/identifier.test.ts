import { describe, expect, it } from 'vite-plus/test'

import {
  makeOwnKey,
  makeSafeKey,
  resolveOpenAPIRef,
  toIdentifierPascalCase,
  toPascalCase,
} from './identifier.js'

describe('toPascalCase', () => {
  it.each([
    ['foo', 'Foo'],
    ['fooBar', 'FooBar'],
    // An identifier stays as it is.
    ['foo_bar', 'Foo_bar'],
    ['_foo', '_foo'],
    ['Foo2', 'Foo2'],
    // Any other name is made one: `const Foo-barSchema` does not parse.
    ['foo-bar', 'FooBar'],
    ['Foo-2', 'Foo2'],
    ['foo-bar_baz', 'FooBarBaz'],
    ['404', '_404'],
    ['2fa', '_2Fa'],
    ['foo bar', 'FooBar'],
    ['foo$bar', 'FooBar'],
    ['-', 'Schema'],
  ])('toPascalCase(%j) → %s', (name, expected) => {
    expect(toPascalCase(name)).toBe(expected)
  })
})

describe('toIdentifierPascalCase', () => {
  it.concurrent.each<[string, string]>([
    ['user', 'User'],
    ['userProfile', 'UserProfile'],
    ['user-name', 'UserName'],
    ['hello_world', 'HelloWorld'],
    ['user.name', 'UserName'],
    ['user name', 'UserName'],
    ['123value', '_123Value'],
    ['a-b-c', 'ABC'],
    ['already-PascalCase', 'AlreadyPascalCase'],
    ['', 'Schema'],
    ['---', 'Schema'],
    ['foo--bar', 'FooBar'],
    ['user_name_test', 'UserNameTest'],
    ['a', 'A'],
    ['ABC', 'ABC'],
    ['123', '_123'],
    ['v2-api-user', 'V2ApiUser'],
    ['com.example.User', 'ComExampleUser'],
    ['foo---bar___baz', 'FooBarBaz'],
    // Non-ASCII names are encoded injectively instead of collapsing to `Schema`
    ['日本語スキーマ', 'U65e5u672cu8a9eu30b9u30adu30fcu30de'],
    ['中文', 'U4e2du6587'],
    ['Схема_Русский', 'U421u445u435u43cu430U420u443u441u441u43au438u439'],
    ['café', 'Cafue9'],
    ['あ', 'U3042'],
    // A code point past the BMP is one character, encoded once.
    ['😀', 'U1f600'],
    // A leading digit takes a `_`, and only the letter after the first digit is raised.
    ['1foo', '_1Foo'],
    ['1Foo', '_1Foo'],
    ['1a2b', '_1A2b'],
  ])('toIdentifierPascalCase(%s) → %s', (input, expected) => {
    expect(toIdentifierPascalCase(input)).toBe(expected)
  })

  it.concurrent('maps distinct non-ASCII names to distinct identifiers (no collapse)', () => {
    expect(toIdentifierPascalCase('日本語')).toBe('U65e5u672cu8a9e')
  })
})

describe('makeSafeKey', () => {
  it.concurrent.each<[string, string]>([
    ['limit', 'limit'],
    ['_x', '_x'],
    ['$x', '$x'],
    // A reserved word is a valid key of an object literal.
    ['class', 'class'],
    // The shape of an identifier: `makeOwnKey` is the one that writes it computed.
    ['__proto__', '__proto__'],
    ['X-Request-ID', '"X-Request-ID"'],
    ['200', '"200"'],
    ['', '""'],
    ['a.b', '"a.b"'],
    ['a\nb', '"a\\nb"'],
  ])('makeSafeKey(%j) → %s', (key, expected) => {
    expect(makeSafeKey(key)).toBe(expected)
  })
})

describe('resolveOpenAPIRef', () => {
  it.concurrent.each<[string, string | null]>([
    ['#/components/schemas/User', 'UserSchema'],
    ['#/components/schemas/user-profile', 'UserProfileSchema'],
    ['#/components/parameters/UserId', 'UserIdParamsSchema'],
    ['#/components/headers/X-Request-Id', 'XRequestIdHeaderSchema'],
    ['#/components/securitySchemes/Bearer', 'BearerSecurityScheme'],
    ['#/components/requestBodies/CreateUser', 'CreateUserRequestBody'],
    ['#/components/responses/NotFound', 'NotFoundResponse'],
    ['#/components/examples/UserExample', 'UserExampleExample'],
    ['#/components/links/GetUser', 'GetUserLink'],
    ['#/components/callbacks/OnEvent', 'OnEventCallback'],
    ['#/components/pathItems/UserPath', 'UserPathPathItem'],
    ['#/components/mediaTypes/JsonMedia', 'JsonMediaMediaTypeSchema'],
    ['#/definitions/Address', null],
    ['#/$defs/Address', null],
    ['#', null],
    // URL-encoded $ref
    ['#/components/schemas/My%20Schema', 'MySchemaSchema'],
    // Empty component name
    ['#/components/schemas/', 'SchemaSchema'],
    // Non-ASCII component names: a percent-encoded $ref resolves to the same
    // identifier as the decoded name, so declaration and reference stay aligned.
    ['#/components/schemas/中文', 'U4e2du6587Schema'],
    ['#/components/schemas/%E4%B8%AD%E6%96%87', 'U4e2du6587Schema'],
    // A sequence that is no encoding is read as it is written, and nothing throws.
    ['#/components/schemas/100%', '_100Schema'],
    ['#/components/schemas/%ZZ', 'ZZSchema'],
  ])('resolveOpenAPIRef(%s) → %s', (input, expected) => {
    expect(resolveOpenAPIRef(input)).toBe(expected)
  })
})

describe('__proto__ keys (#161)', () => {
  it('writes __proto__ as a computed key in value position', () => {
    expect(makeOwnKey('__proto__')).toBe('["__proto__"]')
    expect(makeOwnKey('a')).toBe('a')
    expect(makeOwnKey('a-b')).toBe('"a-b"')
  })
})
