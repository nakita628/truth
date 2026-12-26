import * as v from 'valibot'

const Order2Schema = v.object({ note: v.exactOptional(v.string()) })

export const OrderSchema = v.object({ order: Order2Schema })

export type Order = v.InferOutput<typeof OrderSchema>
