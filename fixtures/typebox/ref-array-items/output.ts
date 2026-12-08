import { Type, type Static } from 'typebox'

const Count = Type.Integer({ minimum: 1 })

const List = Type.Array(Type.Integer(), { maxItems: 3 })

export const Batch = Type.Object({
  ids: Type.Optional(
    Type.Intersect([List, Type.Array(Count)], { default: [1], description: 'The ids to read' }),
  ),
})

export type Batch = Static<typeof Batch>
