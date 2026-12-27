import { Schema } from 'effect'

export const Schema_ = Schema.Struct({
  review_target: Schema.optionalKey(
    Schema.Union([
      Schema.String.check(Schema.isMinCodePoints(1), Schema.isMaxCodePoints(96)).check(
        Schema.makeFilter(
          (input) =>
            !Schema.is(
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'string' ||
                    Schema.is(Schema.String.check(Schema.isPattern(/[^A-Za-z0-9_]/u)))(input),
                ),
              ),
            )(input),
        ),
      ),
      Schema.Null,
    ]),
  ),
  id: Schema.NullOr(Schema.String).check(
    Schema.makeFilter((input) => !['root'].some((item) => item === input)),
  ),
})

export type Schema_ = typeof Schema_.Type
