import { Type, type Static } from 'typebox'

const Retired = Type.Never()

export const Order = Type.Object(
  { name: Type.String(), legacyId: Type.Optional(Type.Never()), coupon: Type.Optional(Retired) },
  { additionalProperties: false },
)

export type Order = Static<typeof Order>
