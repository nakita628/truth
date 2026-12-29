import { Type, type Static } from 'typebox'

const TextSchema = Type.String()

export const LengthsSchema = Type.Object({
  max: Type.Optional(Type.String({ maxLength: 1 })),
  min: Type.Optional(Type.String({ minLength: 2 })),
  nonEmpty: Type.Optional(Type.String({ minLength: 1 })),
  empty: Type.Optional(Type.String({ maxLength: 0 })),
  exact: Type.Optional(Type.String({ minLength: 2, maxLength: 2 })),
  messages: Type.Optional(
    Type.String({
      minLength: 2,
      maxLength: 3,
      errorMessage: { minLength: 'too short', maxLength: 'too long' },
    }),
  ),
  member: Type.Optional(
    Type.Intersect([
      TextSchema,
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String({ maxLength: 1 }),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
})

export type Lengths = Static<typeof LengthsSchema>
