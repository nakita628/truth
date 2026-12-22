import * as z from 'zod'

export const RankedSchema = z.object({
  rank: z.preprocess(
    (val) =>
      val === -1
        ? -1n
        : val === 2
          ? 2n
          : val === 7
            ? 7n
            : val === '-1'
              ? -1n
              : val === '2'
                ? 2n
                : val,
    z.union([z.literal('none'), z.literal('7'), z.literal(-1n), z.literal(2n), z.literal(7n)]),
  ),
})

export type Ranked = z.infer<typeof RankedSchema>
