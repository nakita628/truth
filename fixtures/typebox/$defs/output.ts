import { Type, type Static } from 'typebox'

const AddressSchema = Type.Object({ street: Type.String(), city: Type.String() })

export const UserSchema = Type.Object({
  name: Type.String(),
  address: Type.Optional(AddressSchema),
})

export type User = Static<typeof UserSchema>
