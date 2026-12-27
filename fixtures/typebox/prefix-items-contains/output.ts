import { Type, type Static } from 'typebox'

export const RowSchema = Type.Object({
  open: Type.Optional(
    Type.Array(Type.Unknown(), { prefixItems: [Type.Integer()], contains: Type.Literal(3) }),
  ),
  rest: Type.Optional(
    Type.Array(Type.Integer(), {
      prefixItems: [Type.Integer()],
      contains: Type.Unsafe<any>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String(),
          Type.Number({ minimum: 5 }),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
      minContains: 2,
    }),
  ),
  closed: Type.Optional(
    Type.Tuple([Type.Integer(), Type.Integer()], { contains: Type.Literal(0), maxContains: 1 }),
  ),
  ids: Type.Optional(
    Type.Array(Type.Integer(), { prefixItems: [Type.Integer()], contains: Type.Literal(3) }),
  ),
})

export type Row = Static<typeof RowSchema>
