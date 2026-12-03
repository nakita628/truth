import { Schema } from 'effect'

export const Payload = Schema.StructWithRest(Schema.Struct({ id: Schema.String }), [
  Schema.Record(Schema.String, Schema.Unknown),
])

export type Payload = typeof Payload.Type
