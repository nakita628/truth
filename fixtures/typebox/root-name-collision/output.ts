import { Type, type Static } from 'typebox'

const Order2Schema = Type.Object({ note: Type.Optional(Type.String()) })

export const OrderSchema = Type.Object({ order: Order2Schema })

export type Order = Static<typeof OrderSchema>
