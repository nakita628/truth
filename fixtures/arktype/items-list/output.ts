import { type } from 'arktype'

export const Pair = type([['string', '?'], ['number.integer', '?'], '...', 'boolean[]'])

export type Pair = typeof Pair.infer
