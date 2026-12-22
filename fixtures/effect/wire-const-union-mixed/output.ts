// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member

import { Effect, Schema, SchemaTransformation } from 'effect'

export const QuerySchema = Schema.Struct({
  level: Schema.Union([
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
    Schema.String.check(
      Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
    ).pipe(
      Schema.decodeTo(
        Schema.Boolean,
        SchemaTransformation.transform({
          decode: (input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input),
          encode: (output) => (output ? 'true' : 'false'),
        }),
      ),
    ),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  rank: Schema.Union([
    Schema.Literal('1'),
    Schema.Union([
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
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  count: Schema.Union([
    Schema.Literal('none'),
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
      .check(Schema.isInt()),
  ]).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  flag: Schema.optionalKey(
    Schema.Union([
      Schema.String.check(
        Schema.isPattern(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
      ).pipe(
        Schema.decodeTo(
          Schema.Boolean,
          SchemaTransformation.transform({
            decode: (input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input),
            encode: (output) => (output ? 'true' : 'false'),
          }),
        ),
      ),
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
    ]),
  ),
})

export type Query = typeof QuerySchema.Type
