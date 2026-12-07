import { Schema } from 'effect'

export const Pair = Schema.TupleWithRest(
  Schema.Tuple([Schema.String, Schema.Number.check(Schema.isInt())]),
  [Schema.Boolean],
)

export type Pair = typeof Pair.Type
