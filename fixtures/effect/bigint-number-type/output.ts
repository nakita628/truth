import { Effect, Schema, SchemaTransformation } from 'effect'

export const CounterSchema = Schema.Struct({
  mixed: Schema.Number.pipe(Schema.withDecodingDefault(Effect.succeed(5))),
  text: Schema.Number.pipe(Schema.withDecodingDefault(Effect.succeed(7))),
  big: Schema.Union([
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
    .pipe(Schema.withDecodingDefault(Effect.succeed(5n))),
})

export type Counter = typeof CounterSchema.Type
