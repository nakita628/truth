import { Effect, Schema, SchemaTransformation } from 'effect'

type _Query = {
  readonly count?: _Count
  readonly limit?: number
  readonly page?: number
  readonly ids?: readonly number[]
}

type _Count = number

const Count: Schema.Schema<_Count> = Schema.Number.check(Schema.isInt())

export const Query: Schema.Schema<_Query> = Schema.Struct({
  count: Schema.suspend(() => Count).pipe(Schema.withDecodingDefault(Effect.succeed(1))),
  limit: Schema.Number.check(Schema.isInt()).pipe(Schema.withDecodingDefault(Effect.succeed(10))),
  page: Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
    .pipe(
      Schema.decodeTo(
        Schema.Finite,
        SchemaTransformation.transform({
          decode: (input) => globalThis.Number(input),
          encode: (output) => globalThis.String(output),
        }),
      ),
    )
    .check(Schema.isInt())
    .pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  ids: Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform<unknown, unknown>({
        decode: (input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        encode: (output) => output,
      }),
    ),
    Schema.decodeTo(
      Schema.Array(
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
          .check(Schema.isInt()),
      ),
    ),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed([1, 2]))),
})

export type Query = typeof Query.Type
