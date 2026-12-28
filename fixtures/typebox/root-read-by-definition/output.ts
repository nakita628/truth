import { Type, type Static } from 'typebox'

export const AnimalSchema = Type.Cyclic(
  {
    ColorSchema: Type.Union([Type.Literal('red'), Type.Literal('blue')]),
    ZooSchema: Type.Array(Type.Ref('AnimalSchema')),
    TownSchema: Type.Object({ zoo: Type.Optional(Type.Ref('ZooSchema')) }),
    AnimalSchema: Type.Object({
      name: Type.String(),
      color: Type.Optional(Type.Ref('ColorSchema')),
    }),
  },
  'AnimalSchema',
)

export type Animal = Static<typeof AnimalSchema>
