import { Type, type Static } from 'typebox'

export const BoundedSchema = Type.Integer({ minimum: 5 })

export type Bounded = Static<typeof BoundedSchema>
