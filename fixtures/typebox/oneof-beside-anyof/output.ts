import { Type, type Static } from 'typebox'

export const ContactSchema = Type.Intersect([
  Type.Object({
    email: Type.Optional(Type.String()),
    phone: Type.Optional(Type.String()),
    first: Type.Optional(Type.String()),
    last: Type.Optional(Type.String()),
  }),
  Type.Unsafe<unknown>(
    Type.Intersect([
      Type.Union([
        Type.Unsafe<any>(
          Type.Union([
            Type.Object({ email: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
        Type.Unsafe<any>(
          Type.Union([
            Type.Object({ phone: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      ]),
      Type.Union([
        Type.Unsafe<any>(
          Type.Union([
            Type.Object({ first: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
        Type.Unsafe<any>(
          Type.Union([
            Type.Object({ last: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      ]),
    ]),
  ),
])

export type Contact = Static<typeof ContactSchema>
