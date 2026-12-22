import { Effect, Schema, SchemaTransformation } from 'effect'

export const IdsSchema = Schema.Struct({
  ids: Schema.Array(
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
  ).pipe(Schema.withDecodingDefault(Effect.succeed([4n, 5n]))),
  nullable: Schema.Union([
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
    ),
    Schema.Null,
  ]).pipe(Schema.withDecodingDefault(Effect.succeed([7n]))),
  rows: Schema.Array(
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
    }),
  ).pipe(Schema.withDecodingDefault(Effect.succeed([{ id: 1n }]))),
  wide: Schema.Array(Schema.BigInt).pipe(
    Schema.withDecodingDefault(Effect.succeed([globalThis.BigInt(8), globalThis.BigInt(9)])),
  ),
  row: Schema.Struct({
    id: Schema.optionalKey(Schema.BigInt),
    name: Schema.optionalKey(Schema.String),
  }).pipe(Schema.withDecodingDefault(Effect.succeed({ id: globalThis.BigInt(2), name: 'x' }))),
})

export type Ids = typeof IdsSchema.Type
