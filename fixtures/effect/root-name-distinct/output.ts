import { Schema } from 'effect'

const OrderSchema = Schema.Struct({ note: Schema.optionalKey(Schema.String) })

export const EnvelopeSchema = Schema.Struct({ order: OrderSchema })

export type Envelope = typeof EnvelopeSchema.Type
