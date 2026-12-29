import { Type, type Static } from 'typebox'

export const RequestSchema = Type.Object({
  all: Type.Optional(
    Type.Intersect([Type.Object({ id: Type.Integer() }), Type.Object({ limit: Type.Integer() })]),
  ),
  any: Type.Optional(
    Type.Intersect([
      Type.Object({ id: Type.Integer() }),
      Type.Union([Type.Object({ limit: Type.Integer() }), Type.Object({ cursor: Type.String() })]),
    ]),
  ),
  one: Type.Optional(
    Type.Intersect([
      Type.Object({ id: Type.Integer() }),
      Type.Union([Type.Object({ limit: Type.Integer() }), Type.Object({ cursor: Type.String() })]),
    ]),
  ),
  member: Type.Optional(
    Type.Intersect([Type.Object({ limit: Type.Integer() }), Type.Object({ id: Type.Integer() })]),
  ),
  filled: Type.Optional(
    Type.Intersect([Type.Object({ id: Type.Integer() }), Type.Object({ limit: Type.Integer() })], {
      default: { id: 1, limit: 2 },
    }),
  ),
})

export type RequestType = Static<typeof RequestSchema>
