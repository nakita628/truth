import * as v from 'valibot'

export const PairSchema = v.union([
  v.strictTuple([v.literal(1)]),
  v.strictTuple([v.literal(1), v.literal(2)]),
])

export type Pair = v.InferOutput<typeof PairSchema>
