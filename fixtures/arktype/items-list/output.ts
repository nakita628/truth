import { type } from 'arktype'

export const PairSchema = type([['string', '?'], ['number.integer', '?'], '...', 'boolean[]'])

export type Pair = typeof PairSchema.infer
