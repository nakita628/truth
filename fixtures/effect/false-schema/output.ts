import { Schema } from 'effect'

type _Order = { readonly name: string; readonly legacyId?: never; readonly coupon?: _Retired }

type _Retired = never

const Retired: Schema.Schema<_Retired> = Schema.Never

export const Order: Schema.Schema<_Order> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    legacyId: Schema.optionalKey(Schema.Never),
    coupon: Schema.optionalKey(Schema.suspend(() => Retired)),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'legacyId', 'coupon'].includes(key)),
  ),
)

export type Order = typeof Order.Type
