import { Type, type Static } from 'typebox'

const RetiredSchema = Type.Never()

export const OrderSchema = Type.Object(
  {
    name: Type.String(),
    legacyId: Type.Optional(Type.Never()),
    coupon: Type.Optional(RetiredSchema),
  },
  { additionalProperties: false },
)

export type Order = Static<typeof OrderSchema>
