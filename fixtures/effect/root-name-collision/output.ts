import { Schema } from 'effect'

const Order2Schema = Schema.Struct({ note: Schema.optionalKey(Schema.String) })

export const OrderSchema = Schema.Struct({ order: Order2Schema })

export type Order = typeof OrderSchema.Type
