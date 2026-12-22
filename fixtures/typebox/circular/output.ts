import { Type, type Static } from 'typebox'

export const ASchema = Type.Cyclic(
  {
    BSchema: Type.Object({ a: Type.Optional(Type.Ref('ASchema')) }),
    ASchema: Type.Object({ b: Type.Optional(Type.Ref('BSchema')) }),
  },
  'ASchema',
)

export type A = Static<typeof ASchema>
