// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import { Effect, Schema, SchemaTransformation } from 'effect'

type _Query = {
  readonly levels?: readonly ('1' | 1 | 2)[]
  readonly flags?: readonly ('true' | true | 'a')[]
  readonly refs?: readonly _Level[]
  readonly pair?: readonly unknown[]
}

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
  levels: Schema.Unknown.pipe(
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
        Schema.Union([
          Schema.Literal('1'),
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
            .pipe(Schema.decodeTo(Schema.Literal(1))),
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
        ]),
      ),
    ),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed([1, 2]))),
  flags: Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform<unknown, unknown>({
        decode: (input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        encode: (output) => output,
      }),
    ),
    Schema.decodeTo(Schema.Array(Schema.Literals(['true', true, 'a']))),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed([true, 'a']))),
  refs: Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform<unknown, unknown>({
        decode: (input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        encode: (output) => output,
      }),
    ),
    Schema.decodeTo(Schema.Array(Schema.suspend(() => Level))),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed([1]))),
  pair: Schema.Unknown.pipe(
    Schema.decodeTo(
      Schema.Unknown,
      SchemaTransformation.transform<unknown, unknown>({
        decode: (input) =>
          input === undefined || globalThis.Array.isArray(input) ? input : [input],
        encode: (output) => output,
      }),
    ),
    Schema.decodeTo(
      Schema.Tuple([
        Schema.Literals(['1', 1]),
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
      ]),
    ),
  ).pipe(Schema.withDecodingDefaultType(Effect.succeed([1, 1]))),
})

export type Query = typeof Query.Type
