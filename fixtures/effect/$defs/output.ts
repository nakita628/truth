import { Schema } from 'effect'

const AddressSchema = Schema.Struct({ street: Schema.String, city: Schema.String })

export const UserSchema = Schema.Struct({
  name: Schema.String,
  address: Schema.optionalKey(AddressSchema),
})

export type User = typeof UserSchema.Type
