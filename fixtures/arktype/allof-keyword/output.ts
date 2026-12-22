import { type } from 'arktype'

export const BoundedSchema = type('number.integer >= 5')

export type Bounded = typeof BoundedSchema.infer
