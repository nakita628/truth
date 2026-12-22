import * as v from 'valibot'

export const UserSchema = v.object({
  name: v.pipe(v.string(), v.minCodePoints(1)),
  email: v.pipe(v.string(), v.email()),
  address: v.object({ city: v.string(), zip: v.pipe(v.string(), v.regex(/^\d{3}-\d{4}$/)) }),
})

export type User = v.InferOutput<typeof UserSchema>
