import { Schema } from 'effect'

const OrderSchemaSchema = Schema.Struct({ note: Schema.optionalKey(Schema.String) })

export const OrderSchema = Schema.Struct({ order: OrderSchemaSchema })

export type Order = typeof OrderSchema.Type
