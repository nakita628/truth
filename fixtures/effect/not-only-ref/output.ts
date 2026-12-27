import { Schema } from 'effect'

const ReservedSchema = Schema.String.check(Schema.isMaxCodePoints(2))

const OwnerSchema = Schema.Struct({
  nick: Schema.NullOr(Schema.String).check(
    Schema.makeFilter((input) => !Schema.is(ReservedSchema)(input)),
  ),
})

const SmallSchema = Schema.Number.check(Schema.isInt(), Schema.isLessThanOrEqualTo(2))

export const AccountSchema = Schema.Struct({
  name: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => !Schema.is(ReservedSchema)(input), { message: 'reserved' }),
    ),
  ),
  level: Schema.optionalKey(
    Schema.Literals(['a', 'abc']).check(
      Schema.makeFilter((input) => !Schema.is(ReservedSchema)(input)),
    ),
  ),
  size: Schema.optionalKey(
    Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(SmallSchema)(input))),
  ),
  owner: Schema.optionalKey(OwnerSchema),
})

export type Account = typeof AccountSchema.Type
