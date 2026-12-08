import { Schema } from 'effect'

export const Pair = Schema.Tuple([
  Schema.optionalKey(Schema.String),
  Schema.optionalKey(Schema.Number.check(Schema.isInt())),
])

export type Pair = typeof Pair.Type
