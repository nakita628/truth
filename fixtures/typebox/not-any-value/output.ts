// FIXME: JSON Schema `not` is not enforced by this generator; TypeBox v1 has no runtime `Type.Not` and `Value.Check` ignores the keyword (the schema is generated without it)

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
