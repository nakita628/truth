import { Type, type Static } from 'typebox'

export const ObjectSchema = Type.Object(
  { a: Type.Optional(Type.String()), b: Type.Optional(Type.Integer()) },
  { minProperties: 1, dependentRequired: { a: ['b'] } },
)

export type ObjectType = Static<typeof ObjectSchema>
