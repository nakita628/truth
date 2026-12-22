import { Effect, Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Struct({
  rank: Schema.Union([
    Schema.Literal('1'),
    Schema.BigIntFromString.pipe(Schema.decodeTo(Schema.Literal(1n))),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1n))),
  level: Schema.Union([
    Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
      .pipe(
        Schema.decodeTo(
          Schema.Finite,
          SchemaTransformation.transform({
            decode: (input) => globalThis.Number(input),
            encode: (output) => globalThis.String(output),
          }),
        ),
      )
      .pipe(Schema.decodeTo(Schema.Literal(2))),
    Schema.BigIntFromString.pipe(Schema.decodeTo(Schema.Literal(1n))),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1n))),
  size: Schema.Union([
    Schema.String,
    Schema.BigIntFromString.check(
      Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
    ),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(5n))),
})

export type Query = typeof QuerySchema.Type
