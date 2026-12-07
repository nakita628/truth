import { Effect, Schema } from 'effect'

export const Settings = Schema.Struct({
  mode: Schema.optionalKey(
    Schema.Union([
      Schema.Struct({
        level: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('low'))),
      }),
      Schema.String,
    ]),
  ),
})

export type Settings = typeof Settings.Type
