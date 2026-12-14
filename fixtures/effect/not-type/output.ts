import { Schema } from 'effect'

export const Schema_ = Schema.Struct({
  review_target: Schema.optionalKey(
    Schema.Union([
      Schema.String.check(Schema.isMinCodePoints(1), Schema.isMaxCodePoints(96)),
      Schema.Null,
    ]),
  ),
  id: Schema.NullOr(Schema.String).check(
    Schema.makeFilter((input) => !['root'].some((item) => item === input)),
  ),
})

export type Schema_ = typeof Schema_.Type
