import { Type, type Static } from 'typebox'

const DSchema = Type.Object({ text: Type.Optional(Type.String()) })

export const ItemSchema = Type.Object({
  detail: Type.Optional(
    Type.Intersect([
      DSchema,
      Type.Object({
        comment: Type.Optional(Type.String({ default: 'N/A' })),
        id: Type.Optional(Type.Integer()),
      }),
    ]),
  ),
})

export type Item = Static<typeof ItemSchema>
