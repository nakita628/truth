import { type } from 'arktype'

export const TupleSchema = type([['string', '?'], ['boolean', '?'], '...', 'number.integer[]'])

export type Tuple = typeof TupleSchema.infer
