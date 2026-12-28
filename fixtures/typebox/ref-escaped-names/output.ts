import { Type, type Static } from 'typebox'

export const OwnerSchema = Type.Cyclic(
  {
    MNSchema: Type.Integer(),
    PetsDogSchema: Type.String(),
    P1qSchema: Type.Boolean(),
    TreeNodeSchema: Type.Object({ next: Type.Optional(Type.Ref('TreeNodeSchema')) }),
    OwnerSchema: Type.Object({
      pet: Type.Optional(Type.Ref('PetsDogSchema')),
      code: Type.Optional(Type.Ref('MNSchema')),
      flag: Type.Optional(Type.Ref('P1qSchema')),
      tree: Type.Optional(Type.Ref('TreeNodeSchema')),
    }),
  },
  'OwnerSchema',
)

export type Owner = Static<typeof OwnerSchema>
