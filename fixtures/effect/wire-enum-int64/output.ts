import { Effect, Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Struct({
  rank: Schema.String.pipe(
    Schema.decodeTo(
      Schema.Union([Schema.String, Schema.Number, Schema.BigInt, Schema.Boolean]),
      SchemaTransformation.transform<string | number | bigint | boolean, string>({
        decode: (input) => (input === '-1' ? -1n : input === '2' ? 2n : input),
        encode: (output) => globalThis.String(output),
      }),
    ),
  )
    .pipe(Schema.decodeTo(Schema.Literals(['none', -1n, 2n])))
    .pipe(Schema.withDecodingDefaultType(Effect.succeed(2n))),
  count: Schema.optionalKey(
    Schema.String.pipe(
      Schema.decodeTo(
        Schema.Union([Schema.String, Schema.Number, Schema.BigInt, Schema.Boolean]),
        SchemaTransformation.transform<string | number | bigint | boolean, string>({
          decode: (input) => (input === '0' ? 0n : input === 'true' ? true : input),
          encode: (output) => globalThis.String(output),
        }),
      ),
    ).pipe(Schema.decodeTo(Schema.Literals(['all', 0n, true]))),
  ),
})

export type Query = typeof QuerySchema.Type
