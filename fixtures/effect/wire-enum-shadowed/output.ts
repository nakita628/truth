// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member
// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import { Effect, Schema, SchemaTransformation } from 'effect'

export const Query = Schema.Struct({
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
})

export type Query = typeof Query.Type
