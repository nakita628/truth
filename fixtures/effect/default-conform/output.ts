import { Effect, Schema } from 'effect'

const ModeSchema = Schema.Literals(['coerce', 'ignore_malformed', 'strict'])

const PrecisionSchema = Schema.Number

export const SettingsSchema = Schema.Struct({
  precision: PrecisionSchema.pipe(Schema.withDecodingDefault(Effect.succeed(7))),
  mode: Schema.optionalKey(ModeSchema),
  fallbackMode: ModeSchema.pipe(Schema.withDecodingDefault(Effect.succeed('coerce'))),
  ratio: Schema.Number.pipe(Schema.withDecodingDefault(Effect.succeed(0.5))),
  count: Schema.optionalKey(Schema.NullOr(Schema.Number.check(Schema.isInt()))),
  attachments: Schema.optionalKey(
    Schema.Union([Schema.Literal('cover'), Schema.Boolean]).check(
      Schema.makeFilter((input) => Schema.is(Schema.String)(input)),
    ),
  ),
})

export type Settings = typeof SettingsSchema.Type
