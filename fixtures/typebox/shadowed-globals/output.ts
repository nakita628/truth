import { Type, type Static } from 'typebox'

export const Object = Type.Object(
  { a: Type.Optional(Type.String()), b: Type.Optional(Type.Integer()) },
  { minProperties: 1, dependentRequired: { a: ['b'] } },
)

export type Object = Static<typeof Object>
