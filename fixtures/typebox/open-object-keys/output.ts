import { Type, type Static } from 'typebox'

export const OpenSchema = Type.Object({
  open: Type.Optional(Type.Object({ a: Type.Optional(Type.String()) })),
  counted: Type.Optional(Type.Object({}, { minProperties: 2 })),
  merged: Type.Optional(
    Type.Intersect([Type.Object({ a: Type.String() }), Type.Object({ b: Type.String() })]),
  ),
  cond: Type.Optional(
    Type.Object(
      { a: Type.Optional(Type.String()), b: Type.Optional(Type.String()) },
      {
        if: Type.Object({ a: Type.Literal('x') }),
        then: Type.Unsafe<any>(
          Type.Union([
            Type.Object({ b: Type.Any() }),
            Type.String(),
            Type.Number(),
            Type.Boolean(),
            Type.Null(),
            Type.Array(Type.Unknown()),
          ]),
        ),
      },
    ),
  ),
})

export type Open = Static<typeof OpenSchema>
