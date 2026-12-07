// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import { Effect, Schema, SchemaTransformation } from 'effect'

type _Query = { readonly page?: number; readonly level?: _Level }

type _Level = '1' | 1 | 2

const Level: Schema.Schema<_Level> = Schema.String.pipe(
  Schema.decodeTo(
    Schema.Union([Schema.String, Schema.Number, Schema.Boolean]),
    SchemaTransformation.transform<string | number | boolean, string>({
      decode: (input) => (input === '2' ? 2 : input),
      encode: (output) => globalThis.String(output),
    }),
  ),
).pipe(Schema.decodeTo(Schema.Literals(['1', 1, 2])))

export const Query: Schema.Schema<_Query> = Schema.Struct({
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
    .check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(1))
    .pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  level: Schema.suspend(() => Level).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
})

export type Query = typeof Query.Type
