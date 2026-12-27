import { Type, type Static } from 'typebox'

export const ChoiceSchema = Type.Object({
  pick: Type.Optional(Type.Unsafe<{ id: 1 }>({ enum: [{ id: 1 }] })),
  code: Type.Optional(Type.Literal('abc')),
  level: Type.Optional(Type.Union([Type.Literal(1), Type.Literal(5)])),
  none: Type.Optional(Type.Never()),
  plain: Type.Optional(Type.Unsafe<{} | { id: 1 }>({ enum: [{}, { id: 1 }] })),
})

export type Choice = Static<typeof ChoiceSchema>
