import { Type, type Static } from 'typebox'

const CountSchema = Type.Integer({ minimum: 1 })

const ListSchema = Type.Array(Type.Integer(), { maxItems: 3 })

export const BatchSchema = Type.Object({
  ids: Type.Optional(
    Type.Intersect([ListSchema, Type.Array(CountSchema)], {
      default: [1],
      description: 'The ids to read',
    }),
  ),
})

export type Batch = Static<typeof BatchSchema>
