import * as v from 'valibot'

export const Pair = v.tupleWithRest([v.string(), v.pipe(v.number(), v.integer())], v.boolean())

export type PairOutput = v.InferOutput<typeof Pair>
