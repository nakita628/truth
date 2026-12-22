import * as z from 'zod'

const AddressSchema = z.object({ street: z.string(), city: z.string() })

export const UserSchema = z.object({ name: z.string(), address: AddressSchema.exactOptional() })

export type User = z.infer<typeof UserSchema>
