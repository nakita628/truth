import { Type, type Static } from 'typebox'

export const TaggedSchema = Type.Object(
  { name: Type.String() },
  { additionalProperties: Type.Integer(), patternProperties: { '^x-': Type.String() } },
)

export type Tagged = Static<typeof TaggedSchema>
