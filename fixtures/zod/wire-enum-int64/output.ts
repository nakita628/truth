import * as z from 'zod'

export const QuerySchema = z.object({
  rank: z
    .preprocess(
      (val) => (val === '-1' ? -1n : val === '2' ? 2n : val),
      z.union([z.literal('none'), z.literal(-1n), z.literal(2n)]),
    )
    .default(2n)
    .exactOptional(),
  count: z
    .preprocess(
      (val) => (val === '0' ? 0n : val === 'true' ? true : val),
      z.union([z.literal('all'), z.literal(0n), z.literal(true)]),
    )
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
