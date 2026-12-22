import { Type, type Static } from 'typebox'

export const ListsSchema = Type.Object({
  pair: Type.Optional(Type.Array(Type.Boolean(), { prefixItems: [Type.String(), Type.Integer()] })),
  open: Type.Optional(Type.Array(Type.Unknown(), { prefixItems: [Type.String(), Type.Integer()] })),
  closed: Type.Optional(Type.Array(Type.Never(), { prefixItems: [Type.String(), Type.Integer()] })),
  rest: Type.Optional(Type.Array(Type.Integer(), { prefixItems: [Type.String()] })),
  filled: Type.Optional(
    Type.Array(Type.Unknown(), { prefixItems: [Type.String(), Type.Integer()], default: ['a', 1] }),
  ),
})

export type Lists = Static<typeof ListsSchema>
