import * as v from 'valibot'

const OrderSchemaSchema = v.object({ note: v.exactOptional(v.string()) })

export const OrderSchema = v.object({ order: OrderSchemaSchema })

export type Order = v.InferOutput<typeof OrderSchema>
