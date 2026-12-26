import { Type, type Static } from 'typebox'

const OrderSchemaSchema = Type.Object({ note: Type.Optional(Type.String()) })

export const OrderSchema = Type.Object({ order: OrderSchemaSchema })

export type Order = Static<typeof OrderSchema>
