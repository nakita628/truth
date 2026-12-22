import { Schema } from 'effect'

export const OrderSchema = Schema.Struct({
  lines: Schema.optionalKey(Schema.Array(Schema.Struct({ sku: Schema.String }))),
  none: Schema.optionalKey(Schema.Array(Schema.Never)),
  closed: Schema.optionalKey(Schema.Array(Schema.Never)),
  open: Schema.optionalKey(Schema.Array(Schema.Unknown)),
  tagged: Schema.optionalKey(
    Schema.Array(Schema.Union([Schema.String, Schema.Number])).check(
      Schema.makeFilter((input) => input.some((item) => Schema.is(Schema.String)(item))),
    ),
  ),
  evaluated: Schema.optionalKey(
    Schema.Array(Schema.Unknown).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                !globalThis.Array.isArray(input) || Schema.is(Schema.Array(Schema.String))(input),
            ),
          ),
        )(input),
      ),
    ),
  ),
})

export type Order = typeof OrderSchema.Type
