import * as v from 'valibot'

const AddressSchema = v.object({ street: v.string(), city: v.string() })

export const UserSchema = v.object({ name: v.string(), address: v.exactOptional(AddressSchema) })

export type User = v.InferOutput<typeof UserSchema>
