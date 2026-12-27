import { Type, type Static } from 'typebox'

const NodeSchema = Type.Union([Type.Object({ id: Type.Integer() }), Type.Array(Type.Integer())])

export const SearchSchema = Type.Object({
  tags: Type.Optional(Type.Union([Type.Array(Type.String()), Type.String({ minLength: 2 })])),
  owner: Type.Optional(
    Type.Union([Type.Object({ name: Type.String() }), Type.String(), Type.Null()]),
  ),
  limit: Type.Optional(Type.Union([Type.String(), Type.Integer({ minimum: 1 })])),
  node: Type.Optional(NodeSchema),
})

export type Search = Static<typeof SearchSchema>
