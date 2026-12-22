import { Type, type Static } from 'typebox'

export const NicknameSchema = Type.Optional(
  Type.Union([Type.String({ default: 'anonymous' }), Type.Null()]),
)

export type Nickname = Static<typeof NicknameSchema>
