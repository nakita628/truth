// FIXME: JSON Schema `not` is not enforced by this generator; TypeBox v1 has no runtime `Type.Not` and `Value.Check` ignores the keyword (the schema is generated without it)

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
    else: Type.Any(),
  },
)

export type Conditional = Static<typeof ConditionalSchema>
