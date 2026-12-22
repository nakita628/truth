import { Type, type Static } from 'typebox'

export const UnionKeysSchema = Type.Object({
  mixed: Type.Optional(
    Type.Intersect([
      Type.Union([
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Any()),
        Type.BigInt(),
        Type.Object({ b: Type.Number() }),
      ]),
      Type.Refine(
        Type.Union([Type.String(), Type.Object({ a: Type.Optional(Type.String()) })]),
        (value) =>
          typeof value !== 'object' ||
          value === null ||
          globalThis.Array.isArray(value) ||
          globalThis.Object.keys(value).every((key) => ['b', 'a'].includes(key)),
        () => 'must not have unevaluated properties',
      ),
    ]),
  ),
  patterned: Type.Optional(
    Type.Refine(
      Type.Intersect([
        Type.Union([Type.Object({ a: Type.String() }), Type.Object({ d: Type.Number() })]),
        Type.Object({}, { patternProperties: { '^x': Type.String() } }),
      ]),
      (value) =>
        typeof value !== 'object' ||
        value === null ||
        globalThis.Array.isArray(value) ||
        globalThis.Object.keys(value).every(
          (key) => ['a', 'd'].includes(key) || new globalThis.RegExp('^x').test(key),
        ),
      () => 'must not have unevaluated properties',
    ),
  ),
})

export type UnionKeys = Static<typeof UnionKeysSchema>
