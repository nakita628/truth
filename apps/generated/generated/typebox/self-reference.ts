import { Type, type Static } from 'typebox'

export const Schema = Type.Cyclic(
  {
    NodeSchema: Type.Object(
      { name: Type.String(), children: Type.Optional(Type.Array(Type.Ref('NodeSchema'))) },
      { additionalProperties: false },
    ),
    Schema: Type.Ref('NodeSchema'),
  },
  'Schema',
)
