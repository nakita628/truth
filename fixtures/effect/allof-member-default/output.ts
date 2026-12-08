import { Effect, Schema } from 'effect'

export const Settings = Schema.Struct({
  retries: Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(0))
    .pipe(Schema.withDecodingDefault(Effect.succeed(3)))
    .annotate({ description: 'How many times a request is retried' }),
  mode: Schema.optionalKey(Schema.Literals(['strict', 'lenient'])),
  label: Schema.String.pipe(Schema.brand('Label')).pipe(
    Schema.withDecodingDefault(Effect.succeed('none')),
  ),
})

export type Settings = typeof Settings.Type
