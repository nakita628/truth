import * as z from 'zod'

const Order2Schema = z.object({ note: z.string().exactOptional() })

export const OrderSchema = z.object({ order: Order2Schema })

export type Order = z.infer<typeof OrderSchema>
