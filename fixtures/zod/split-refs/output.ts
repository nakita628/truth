import * as z from 'zod'

export const UserSchema = z.object({
  name: z.string(),
  address: z
    .object({ street: z.string(), city: z.string(), zip: z.string().exactOptional() })
    .exactOptional(),
})

export type User = z.infer<typeof UserSchema>
