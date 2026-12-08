import * as z from 'zod'

export const Tuple = z.tuple([z.string().optional(), z.boolean().optional()], z.int())

export type Tuple = z.infer<typeof Tuple>
