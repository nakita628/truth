import { Type, type Static } from 'typebox'

export const Labels = Type.Object({
  tags: Type.Optional(
    Type.Object(
      { name: Type.String() },
      { additionalProperties: Type.String(), default: { name: 'x' } },
    ),
  ),
})

export type Labels = Static<typeof Labels>
