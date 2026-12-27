import { Type, type Static } from 'typebox'

export const DefaultsSchema = Type.Object({
  box: Type.Optional(
    Type.Object(
      { n: Type.Optional(Type.Union([Type.Integer(), Type.String()])) },
      { default: { n: 5 } },
    ),
  ),
  list: Type.Optional(Type.Array(Type.Union([Type.Integer(), Type.String()]), { default: [5, 6] })),
})

export type Defaults = Static<typeof DefaultsSchema>
