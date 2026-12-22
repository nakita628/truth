import * as z from 'zod'

export const BoundedSchema = z.int().min(5)

export type Bounded = z.infer<typeof BoundedSchema>
