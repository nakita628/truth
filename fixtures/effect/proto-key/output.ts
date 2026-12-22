import { Effect, Schema } from 'effect'

export const ProtoSchema = Schema.Struct({
  ['__proto__']: Schema.Struct({ a: Schema.String }),
  opts: Schema.Record(Schema.String, Schema.Unknown).pipe(
    Schema.withDecodingDefault(Effect.succeed({ ['__proto__']: { x: 1 } })),
  ),
})

export type Proto = typeof ProtoSchema.Type
