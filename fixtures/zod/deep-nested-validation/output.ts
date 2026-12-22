import * as z from 'zod'

export const UserSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  address: z
    .object({
      city: z.string().exactOptional(),
      zip: z
        .string()
        .regex(/^\d{3}-\d{4}$/)
        .exactOptional(),
    })
    .exactOptional(),
})

export type User = z.infer<typeof UserSchema>
