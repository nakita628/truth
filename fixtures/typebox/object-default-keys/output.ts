import { Type, type Static } from 'typebox'

export const RequestSchema = Type.Object({
  paging: Type.Optional(
    Type.Intersect(
      [
        Type.Object({ page: Type.Integer() }),
        Type.Union([
          Type.Object({ limit: Type.Integer() }),
          Type.Object({ cursor: Type.String() }),
        ]),
      ],
      { default: { page: 1, limit: 10 } },
    ),
  ),
  all: Type.Optional(
    Type.Intersect(
      [Type.Object({ page: Type.Integer() }), Type.Object({ limit: Type.Integer() })],
      { default: { page: 1, limit: 10 } },
    ),
  ),
  members: Type.Optional(
    Type.Intersect(
      [Type.Object({ page: Type.Integer() }), Type.Object({ limit: Type.Integer() })],
      { default: { page: 1, limit: 10 } },
    ),
  ),
  short: Type.Optional(
    Type.Intersect([Type.Object({ page: Type.Integer() }), Type.Object({ limit: Type.Integer() })]),
  ),
})

export type RequestType = Static<typeof RequestSchema>
