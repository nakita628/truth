import { Schema } from 'effect'

const RetiredSchema = Schema.Never

export const OrderSchema = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    legacyId: Schema.optionalKey(Schema.Never),
    coupon: Schema.optionalKey(RetiredSchema),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'legacyId', 'coupon'].includes(key)),
  ),
)

export type Order = typeof OrderSchema.Type
