import { Type, type Static } from 'typebox'

export const BesideSchema = Type.Object({
  union: Type.Optional(
    Type.Intersect([
      Type.Union([Type.Integer(), Type.String()]),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Unknown()),
          Type.String(),
          Type.Number({ minimum: 5 }),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
  filled: Type.Optional(
    Type.Intersect([Type.Union([Type.Integer(), Type.String()])], { default: 1 }),
  ),
  text: Type.Optional(Type.String({ minLength: 1 })),
  list: Type.Optional(
    Type.Intersect([
      Type.Array(Type.Integer()),
      Type.Unsafe<unknown>(
        Type.Union([
          Type.Array(Type.Any(), { minItems: 1 }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Object({}),
        ]),
      ),
    ]),
  ),
})

export type Beside = Static<typeof BesideSchema>
