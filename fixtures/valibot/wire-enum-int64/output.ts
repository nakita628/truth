import * as v from 'valibot'

export const QuerySchema = v.object({
  rank: v.optional(
    v.pipe(
      v.string(),
      v.metadata({ type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2] }),
      v.pipe(
        v.string(),
        v.transform((input) => (input === '-1' ? -1n : input === '2' ? 2n : input)),
        v.union([v.literal('none'), v.literal(-1n), v.literal(2n)]),
      ),
    ),
    '2',
  ),
  count: v.exactOptional(
    v.pipe(
      v.string(),
      v.metadata({
        type: ['string', 'integer', 'boolean'],
        format: 'uint64',
        enum: ['all', 0, true],
      }),
      v.pipe(
        v.string(),
        v.transform((input) => (input === '0' ? 0n : input === 'true' ? true : input)),
        v.union([v.literal('all'), v.literal(0n), v.literal(true)]),
      ),
    ),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
