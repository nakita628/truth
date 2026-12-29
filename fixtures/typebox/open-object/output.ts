import { Type, type Static } from 'typebox'

export const EventSchema = Type.Object({
  extra: Type.Optional(Type.Record(Type.String(), Type.Any())),
  note: Type.Optional(
    Type.Record(Type.String(), Type.Any(), { description: 'Anything', default: {} }),
  ),
  either: Type.Optional(Type.Union([Type.Record(Type.String(), Type.Any()), Type.Null()])),
})

export type EventType = Static<typeof EventSchema>
