import * as z from 'zod'

export const TupleSchema = z.tuple([z.string().optional(), z.boolean().optional()], z.int())

export type Tuple = z.infer<typeof TupleSchema>
