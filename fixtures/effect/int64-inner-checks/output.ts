import { Schema, SchemaTransformation } from 'effect'

export const OrderSchema = Schema.Struct({
  id: Schema.optionalKey(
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
        Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
      )
      .check(
        Schema.makeFilter(
          (input) =>
            !Schema.is(Schema.BigInt.check(Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(2))))(
              input,
            ),
        ),
      ),
  ),
  size: Schema.optionalKey(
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
        Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
      )
      .check(
        Schema.makeFilter(
          (input) =>
            !Schema.is(
              Schema.BigInt.check(Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(3))),
            )(input) ||
            Schema.is(Schema.BigInt.check(Schema.isLessThanOrEqualToBigInt(globalThis.BigInt(10))))(
              input,
            ),
        ),
      ),
  ),
  parent: Schema.optionalKey(
    Schema.NullOr(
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
          Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
        ),
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.BigInt.check(Schema.makeFilter((input) => input % globalThis.BigInt(3) === 0n)),
          )(input),
      ),
    ),
  ),
  items: Schema.optionalKey(
    Schema.Array(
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
          Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
        ),
    ).check(
      Schema.makeFilter((input) =>
        input.some((item) =>
          Schema.is(Schema.BigInt.check(Schema.isGreaterThanOrEqualToBigInt(globalThis.BigInt(3))))(
            item,
          ),
        ),
      ),
    ),
  ),
  owner: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        id: Schema.optionalKey(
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

export type Order = typeof OrderSchema.Type
