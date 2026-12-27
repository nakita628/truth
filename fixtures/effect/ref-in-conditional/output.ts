import { Schema } from 'effect'

const ShortSchema = Schema.String.check(Schema.isMaxCodePoints(2))

export const ParcelSchema = Schema.Struct({
  code: Schema.optionalKey(
    Schema.NullOr(Schema.String.check(Schema.isMinCodePoints(1))).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(ShortSchema)(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'string' ||
                  Schema.is(Schema.String.check(Schema.isPattern(/^x/)))(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
  size: Schema.optionalKey(
    Schema.Literals(["child's", 'xs', 's', 'large']).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(ShortSchema)(input) ||
          Schema.is(Schema.String.check(Schema.isPattern(/^x/)))(input),
      ),
    ),
  ),
})

export type Parcel = typeof ParcelSchema.Type
