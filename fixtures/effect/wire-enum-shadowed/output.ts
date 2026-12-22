// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import { Effect, Schema, SchemaTransformation } from 'effect'

const LevelSchema = Schema.String.pipe(
  Schema.decodeTo(
    Schema.Union([Schema.String, Schema.Number, Schema.Boolean]),
    SchemaTransformation.transform<string | number | boolean, string>({
      decode: (input) => (input === '2' ? 2 : input),
      encode: (output) => globalThis.String(output),
    }),
  ),
).pipe(Schema.decodeTo(Schema.Literals(['1', 1, 2])))

export const QuerySchema = Schema.Struct({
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
  ref: LevelSchema.pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  wrapped: LevelSchema.pipe(Schema.withDecodingDefaultType(Effect.succeed(1))),
  union: Schema.Union([
    LevelSchema,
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

export type Query = typeof QuerySchema.Type
