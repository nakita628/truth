import * as z from 'zod'

export const Pair = z.tuple([z.string(), z.int()], z.boolean())

export type Pair = z.infer<typeof Pair>
