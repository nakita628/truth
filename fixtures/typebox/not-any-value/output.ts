import { Type, type Static } from 'typebox'

export const BatchSchema = Type.Object({
  empty: Type.Optional(Type.Array(Type.Union([Type.Object({ id: Type.Integer() }), Type.Never()]))),
  always: Type.Optional(
    Type.Array(Type.Union([Type.Object({ id: Type.Integer() }), Type.Never()])),
  ),
  gone: Type.Optional(Type.Never({ errorMessage: 'gone' })),
  both: Type.Optional(Type.Never()),
  kept: Type.Optional(Type.Any()),
})

export type Batch = Static<typeof BatchSchema>
