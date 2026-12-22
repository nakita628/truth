import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic(
  {
    NodeSchema: Type.Object({ next: Type.Optional(Type.Ref('NodeSchema')) }),
  },
  'NodeSchema',
  { ref: 'Node' },
)

export type Node = Static<typeof NodeSchema>
