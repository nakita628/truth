import { Type, type Static } from 'typebox'

export const AccountHolderSchema = Type.Cyclic(
  {
    _2FaSchema: Type.Integer(),
    Address2Schema: Type.Object({ street: Type.Optional(Type.String()) }),
    Address2SchemaSchema: Type.String(),
    TreeNodeSchema: Type.Object({
      children: Type.Optional(Type.Array(Type.Ref('TreeNodeSchema'))),
    }),
    UserNameSchema: Type.String({ minLength: 1 }),
    AccountHolderSchema: Type.Object({
      name: Type.Ref('UserNameSchema'),
      code: Type.Optional(Type.Ref('_2FaSchema')),
      home: Type.Optional(Type.Ref('Address2Schema')),
      work: Type.Optional(Type.Ref('Address2SchemaSchema')),
      tree: Type.Optional(Type.Ref('TreeNodeSchema')),
    }),
  },
  'AccountHolderSchema',
)

export type AccountHolder = Static<typeof AccountHolderSchema>
