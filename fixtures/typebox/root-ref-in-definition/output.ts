import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic(
  {
    LeafSchema: Type.Object({ kind: Type.Literal('leaf'), value: Type.Optional(Type.Number()) }),
    BranchSchema: Type.Object({
      kind: Type.Literal('branch'),
      children: Type.Array(Type.Ref('NodeSchema')),
    }),
    NodeSchema: Type.Union([Type.Ref('BranchSchema'), Type.Ref('LeafSchema')]),
  },
  'NodeSchema',
)

export type Node = Static<typeof NodeSchema>
