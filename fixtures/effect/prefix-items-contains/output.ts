import { Schema, SchemaTransformation } from 'effect'

export const RowSchema = Schema.Struct({
  open: Schema.optionalKey(
    Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.Number.check(Schema.isInt()))]), [
      Schema.Unknown,
    ]).check(
      Schema.makeFilter((input) => input.some((item) => Schema.is(Schema.Literal(3))(item))),
    ),
  ),
  rest: Schema.optionalKey(
    Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.Number.check(Schema.isInt()))]), [
      Schema.Number.check(Schema.isInt()),
    ]).check(
      Schema.makeFilter(
        (input) =>
          input.filter((item) =>
            Schema.is(
              Schema.Unknown.check(
                Schema.makeFilter(
                  (input) =>
                    typeof input !== 'number' ||
                    Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(5)))(input),
                ),
              ),
            )(item),
          ).length >= 2,
      ),
    ),
  ),
  closed: Schema.optionalKey(
    Schema.Tuple([Schema.Number.check(Schema.isInt()), Schema.Number.check(Schema.isInt())]).check(
      Schema.makeFilter(
        (input) => input.filter((item) => Schema.is(Schema.Literal(0))(item)).length >= 1,
      ),
      Schema.makeFilter(
        (input) => input.filter((item) => Schema.is(Schema.Literal(0))(item)).length <= 1,
      ),
    ),
  ),
  ids: Schema.optionalKey(
    Schema.TupleWithRest(
      Schema.Tuple([
        Schema.optionalKey(
          Schema.Union([
            Schema.BigInt,
            Schema.Number.check(Schema.isInt()),
            Schema.String.check(Schema.isPattern(/^-?\d+$/)),
          ])
            .pipe(
              Schema.decodeTo(
                Schema.BigInt,
                SchemaTransformation.transform({
                  decode: (input) => globalThis.BigInt(input),
                  encode: (output) => output,
                }),
              ),
            )
            .check(
              Schema.isBetweenBigInt({
                minimum: -9223372036854775808n,
                maximum: 9223372036854775807n,
              }),
            ),
        ),
      ]),
      [
        Schema.Union([
          Schema.BigInt,
          Schema.Number.check(Schema.isInt()),
          Schema.String.check(Schema.isPattern(/^-?\d+$/)),
        ])
          .pipe(
            Schema.decodeTo(
              Schema.BigInt,
              SchemaTransformation.transform({
                decode: (input) => globalThis.BigInt(input),
                encode: (output) => output,
              }),
            ),
          )
          .check(
            Schema.isBetweenBigInt({
              minimum: -9223372036854775808n,
              maximum: 9223372036854775807n,
            }),
          ),
      ],
    ).check(
      Schema.makeFilter((input) =>
        input.some((item) =>
          Schema.is(
            Schema.BigInt.check(
              Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(3)),
              Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(3)),
            ),
          )(item),
        ),
      ),
    ),
  ),
})

export type Row = typeof RowSchema.Type
