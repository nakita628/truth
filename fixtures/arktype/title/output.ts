import { type } from 'arktype'

export const UserSchema = type({ name: 'string', email: 'string.email' })

export type User = typeof UserSchema.infer
