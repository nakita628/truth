import { Type, type Static } from 'typebox'

export const HeldSchema = Type.Object({
  oneOf: Type.Optional(
    Type.Intersect(
      [Type.Union([Type.Object({ a: Type.String() }), Type.Object({ d: Type.Number() })])],
      { unevaluatedProperties: Type.String() },
    ),
  ),
  patterned: Type.Optional(
    Type.Intersect(
      [
        Type.Union([Type.String(), Type.Object({ a: Type.Optional(Type.String()) })]),
        Type.Union([
          Type.Object({}, { patternProperties: { '^x-': Type.Boolean() } }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
          Type.BigInt(),
        ]),
      ],
      { unevaluatedProperties: Type.Integer() },
    ),
  ),
})

export type Held = Static<typeof HeldSchema>
