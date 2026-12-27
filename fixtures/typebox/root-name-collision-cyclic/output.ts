import { Type, type Static } from 'typebox'

export const NodeSchema = Type.Cyclic(
  {
    NodeSchemaSchema: Type.Object({
      value: Type.Number(),
      next: Type.Optional(Type.Ref('NodeSchemaSchema')),
      list: Type.Optional(Type.Ref('NodeSchema')),
    }),
    NodeSchema: Type.Object({ first: Type.Ref('NodeSchemaSchema') }),
  },
  'NodeSchema',
)

export type Node = Static<typeof NodeSchema>
