import { Type, type Static } from 'typebox'

const BigSchema = Type.BigInt()

export const LimitsSchema = Type.Object({
  between: Type.Optional(
    Type.BigInt({ minimum: 1, exclusiveMinimum: 5, maximum: 10, exclusiveMaximum: 8 }),
  ),
  large: Type.Optional(Type.Integer({ default: 9007199254740992 })),
  level: Type.Optional(Type.Union([Type.Literal(9007199254740992), Type.Literal(2)])),
  big: Type.Optional(BigSchema),
  maybe: Type.Optional(Type.Union([BigSchema, Type.Null()])),
})

export type Limits = Static<typeof LimitsSchema>
