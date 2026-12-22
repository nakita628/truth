import { Type, type Static } from 'typebox'

export const UserSchema = Type.Object({
  name: Type.String(),
  email: Type.String({ format: 'email' }),
})

export type User = Static<typeof UserSchema>
