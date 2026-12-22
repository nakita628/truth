import * as v from 'valibot'

export const AccountSchema = v.object({
  name: v.string(),
  password: v.pipe(v.string(), v.metadata({ writeOnly: true })),
})

export type Account = v.InferOutput<typeof AccountSchema>
