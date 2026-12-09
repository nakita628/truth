import { Type, type Static } from 'typebox'

export const Node = Type.Cyclic(
  {
    Leaf: Type.Object({ kind: Type.Literal('leaf'), value: Type.Optional(Type.Number()) }),
    Branch: Type.Object({ kind: Type.Literal('branch'), children: Type.Array(Type.Ref('Node')) }),
    Node: Type.Union([Type.Ref('Branch'), Type.Ref('Leaf')]),
  },
  'Node',
)

export type Node = Static<typeof Node>
