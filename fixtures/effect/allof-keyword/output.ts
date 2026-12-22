import { Schema } from 'effect'

export const BoundedSchema = Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(5))

export type Bounded = typeof BoundedSchema.Type
