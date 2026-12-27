import { Type, type Static } from 'typebox'

const OrderSchema = Type.Object({ note: Type.Optional(Type.String()) })

export const EnvelopeSchema = Type.Object({ order: OrderSchema })

export type Envelope = Static<typeof EnvelopeSchema>
