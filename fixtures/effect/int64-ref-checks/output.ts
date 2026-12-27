import { Schema, SchemaTransformation } from 'effect'

const OrderIdSchema = Schema.Union([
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
  .check(Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }))

export const BatchSchema = Schema.Struct({
  ids: Schema.optionalKey(
    Schema.Array(OrderIdSchema).check(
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
  others: Schema.optionalKey(
    Schema.Array(OrderIdSchema).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.Array(Schema.Unknown).check(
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
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
  owner: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        id: Schema.optionalKey(OrderIdSchema),
        name: Schema.optionalKey(Schema.String),
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Struct({
              id: Schema.BigInt.check(
                Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(3)),
                Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(3)),
              ),
            }),
          )(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.StructWithRest(Schema.Struct({}), [
                      Schema.Record(Schema.String, Schema.Unknown),
                    ]).check(
                      Schema.makeFilter((input) =>
                        ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
})

export type Batch = typeof BatchSchema.Type
