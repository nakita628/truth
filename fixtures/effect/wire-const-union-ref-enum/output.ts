// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import { Effect, Schema, SchemaTransformation } from 'effect'

type _Query = {
  readonly level?: _One | 1
  readonly rank?: '1' | _Num | 2
  readonly mode?: '1' | 1
  readonly flag?: 'true' | true
}

type _Num = 1

type _One = '1'

const Num: Schema.Schema<_Num> = Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\d*)$/))
  .pipe(
    Schema.decodeTo(
      Schema.Finite,
      SchemaTransformation.transform({
        decode: (input) => globalThis.Number(input),
        encode: (output) => globalThis.String(output),
      }),
    ),
  )
  .pipe(Schema.decodeTo(Schema.Literal(1)))

const One: Schema.Schema<_One> = Schema.Literal('1')

export const Query: Schema.Schema<_Query> = Schema.Struct({
  level: Schema.Union([
    Schema.suspend(() => One),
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
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  rank: Schema.Union([
    Schema.Literal('1'),
    Schema.suspend(() => Num),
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
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  mode: Schema.Union([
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
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  flag: Schema.Union([
    Schema.Literal('true'),
    Schema.String.check(
      Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
    )
      .pipe(
        Schema.decodeTo(
          Schema.Boolean,
          SchemaTransformation.transform({
            decode: (input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input),
            encode: (output) => (output ? 'true' : 'false'),
          }),
        ),
      )
      .pipe(Schema.decodeTo(Schema.Literal(true))),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(true))),
})

export type Query = typeof Query.Type
