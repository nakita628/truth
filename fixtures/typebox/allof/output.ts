import { Type, type Static } from 'typebox'

export const CombinedSchema = Type.Intersect([
  Type.Object({ name: Type.String() }),
  Type.Object({ age: Type.Number() }),
])

export type Combined = Static<typeof CombinedSchema>
