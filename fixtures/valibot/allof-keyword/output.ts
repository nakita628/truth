import * as v from 'valibot'

export const BoundedSchema = v.pipe(v.number(), v.integer(), v.minValue(5))

export type Bounded = v.InferOutput<typeof BoundedSchema>
