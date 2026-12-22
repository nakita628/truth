import * as v from 'valibot'

export const UserSchema = v.object({ name: v.string(), email: v.pipe(v.string(), v.email()) })

export type User = v.InferOutput<typeof UserSchema>
