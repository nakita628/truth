import * as z from 'zod'

const OrderSchemaSchema = z.object({ note: z.string().exactOptional() })

export const OrderSchema = z.object({ order: OrderSchemaSchema })

export type Order = z.infer<typeof OrderSchema>
