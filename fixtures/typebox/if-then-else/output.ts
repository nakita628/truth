import { Type, type Static } from 'typebox'

export const ConditionalSchema = Type.Object(
  { kind: Type.String(), value: Type.Optional(Type.String()) },
  {
    if: Type.Object({ kind: Type.Optional(Type.Literal('named')) }),
    then: Type.Unsafe<any>(
      Type.Union([
        Type.Object({ value: Type.Any() }),
        Type.String(),
        Type.Number(),
        Type.Boolean(),
        Type.Null(),
        Type.Array(Type.Unknown()),
      ]),
    ),
    else: Type.Any({
      not: Type.Unsafe<any>(
        Type.Union([
          Type.Object({ value: Type.Any() }),
          Type.String(),
          Type.Number(),
          Type.Boolean(),
          Type.Null(),
          Type.Array(Type.Unknown()),
        ]),
      ),
    }),
  },
)

export type Conditional = Static<typeof ConditionalSchema>
