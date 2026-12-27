import * as v from 'valibot'

const OrderSchema = v.object({ note: v.exactOptional(v.string()) })

export const EnvelopeSchema = v.object({ order: OrderSchema })

export type Envelope = v.InferOutput<typeof EnvelopeSchema>
