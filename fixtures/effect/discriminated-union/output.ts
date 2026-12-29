import { Schema } from 'effect'

export const EventSchema = Schema.Union([
  Schema.Struct({
    type: Schema.Literal('click'),
    x: Schema.Number.check(Schema.isInt()),
    y: Schema.Number.check(Schema.isInt()),
  }),
  Schema.Struct({ type: Schema.Literal('keypress'), key: Schema.String }),
])

export type EventType = typeof EventSchema.Type
