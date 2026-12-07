// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import { Effect, Schema, SchemaTransformation } from 'effect'

type _Query = {
  readonly level?: '1' | 1 | 2
  readonly flag?: 'true' | true
  readonly ref?: _Level
  readonly wrapped?: _Level
  readonly union?: _Level | boolean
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
  level: Schema.String.pipe(
    Schema.decodeTo(
      Schema.Union([Schema.String, Schema.Number, Schema.Boolean]),
      SchemaTransformation.transform<string | number | boolean, string>({
        decode: (input) => (input === '2' ? 2 : input),
        encode: (output) => globalThis.String(output),
      }),
    ),
  )
    .pipe(Schema.decodeTo(Schema.Literals(['1', 1, 2])))
    .pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  flag: Schema.Literals(['true', true]).pipe(Schema.withDecodingDefaultType(Effect.succeed(true))),
  ref: Schema.suspend(() => Level).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  wrapped: Schema.suspend(() => Level).pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  union: Schema.Union([
    Schema.suspend(() => Level),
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
})

export type Query = typeof Query.Type
