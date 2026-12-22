import { Type, type Static } from 'typebox'

export const ShapeSchema = Type.Union(
  [
    Type.Object({ kind: Type.Literal('circle'), radius: Type.Number() }),
    Type.Object({ kind: Type.Literal('rectangle'), width: Type.Number(), height: Type.Number() }),
  ],
  { errorMessage: 'Must be a valid shape' },
)

export type Shape = Static<typeof ShapeSchema>
