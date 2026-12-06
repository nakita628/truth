import { Type, type Static } from 'typebox'

export const Siblings = Type.Object({
  bare: Type.Optional(
    Type.Intersect([
      Type.Union([
        Type.Union([Type.String(), Type.Null()]),
        Type.Object({ a: Type.Optional(Type.String()) }),
      ]),
      Type.Object({}),
    ]),
  ),
  required: Type.Optional(Type.Intersect([Type.Object({ a: Type.String() }), Type.Object({})])),
  either: Type.Optional(
    Type.Intersect([
      Type.Object({ kind: Type.Any() }),
      Type.Union([Type.Object({ a: Type.String() }), Type.Object({ b: Type.String() })]),
    ]),
  ),
})

export type Siblings = Static<typeof Siblings>
