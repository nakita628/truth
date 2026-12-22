import { Schema } from 'effect'

export const PairSchema = Schema.Tuple([
  Schema.optionalKey(Schema.String),
  Schema.optionalKey(Schema.Number.check(Schema.isInt())),
])

export type Pair = typeof PairSchema.Type
