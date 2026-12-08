import { Type, type Static } from 'typebox'

export const Labels = Type.Object(
  { name: Type.String() },
  { additionalProperties: Type.String(), minProperties: 1, description: 'Labels by key' },
)

export type Labels = Static<typeof Labels>
