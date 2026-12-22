import { Type, type Static } from 'typebox'

export const ShadowedSchema = Type.Object({
  merged: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.Optional(Type.String()) }),
      Type.Object({ b: Type.Optional(Type.Any()) }),
    ]),
  ),
  beside: Type.Optional(
    Type.Intersect([
      Type.Object({ b: Type.Optional(Type.String()) }),
      Type.Object({ b: Type.Optional(Type.Any()) }),
    ]),
  ),
})

export type Shadowed = Static<typeof ShadowedSchema>
