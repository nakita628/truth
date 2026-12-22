import * as v from 'valibot'

export const RankedSchema = v.object({
  rank: v.pipe(
    v.unknown(),
    v.transform((input) =>
      input === -1
        ? -1n
        : input === 2
          ? 2n
          : input === 7
            ? 7n
            : input === '-1'
              ? -1n
              : input === '2'
                ? 2n
                : input,
    ),
    v.union([v.literal('none'), v.literal('7'), v.literal(-1n), v.literal(2n), v.literal(7n)]),
  ),
})

export type Ranked = v.InferOutput<typeof RankedSchema>
