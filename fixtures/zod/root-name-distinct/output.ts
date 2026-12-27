import * as z from 'zod'

const OrderSchema = z.object({ note: z.string().exactOptional() })

export const EnvelopeSchema = z.object({ order: OrderSchema })

export type Envelope = z.infer<typeof EnvelopeSchema>
