import { Effect, Schema } from 'effect'

export const InnerDefaultSchema = Schema.Struct({
  p: Schema.optionalKey(
    Schema.Struct({
      ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
      ...Schema.Struct({ c: Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed('d'))) })
        .fields,
    }),
  ),
})

export type InnerDefault = typeof InnerDefaultSchema.Type
