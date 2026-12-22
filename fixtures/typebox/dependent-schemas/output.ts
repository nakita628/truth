import { Type, type Static } from 'typebox'

export const PaymentSchema = Type.Object(
  { method: Type.String() },
  { dependentSchemas: { method: Type.Object({ card: Type.String() }) } },
)

export type Payment = Static<typeof PaymentSchema>
