import { Type, type Static } from 'typebox'

export const UnevaluatedSchema = Type.Object({
  either: Type.Optional(
    Type.Refine(
      Type.Union([Type.Object({ a: Type.String() }), Type.Object({ d: Type.Number() })]),
      (value) =>
        typeof value !== 'object' ||
        value === null ||
        globalThis.Array.isArray(value) ||
        globalThis.Object.keys(value).every((key) => ['a', 'd'].includes(key)),
      () => 'must not have unevaluated properties',
    ),
  ),
  mixed: Type.Optional(
    Type.Refine(
      Type.Union([Type.String(), Type.Object({ a: Type.Optional(Type.String()) })]),
      (value) =>
        typeof value !== 'object' ||
        value === null ||
        globalThis.Array.isArray(value) ||
        globalThis.Object.keys(value).every((key) => ['a'].includes(key)),
      () => 'must not have unevaluated properties',
    ),
  ),
  beside: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.String() }),
      Type.Refine(
        Type.Union([Type.Object({ a: Type.String() }), Type.Object({ c: Type.String() })]),
        (value) =>
          typeof value !== 'object' ||
          value === null ||
          globalThis.Array.isArray(value) ||
          globalThis.Object.keys(value).every((key) => ['b', 'a', 'c'].includes(key)),
        () => 'must not have unevaluated properties',
      ),
    ]),
  ),
})

export type Unevaluated = Static<typeof UnevaluatedSchema>
