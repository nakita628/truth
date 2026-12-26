import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic(
  {
    Node2Schema: Type.Object({
      value: Type.Number(),
      next: Type.Optional(Type.Ref('Node2Schema')),
      list: Type.Optional(Type.Ref('NodeSchema')),
    }),
    NodeSchema: Type.Object({ first: Type.Ref('Node2Schema') }),
  },
  'NodeSchema',
)

export type Node = Static<typeof NodeSchema>
