import * as z from 'zod'

const ReservedSchema = z.string().max(2)

const OwnerSchema = z.object({
  nick: z
    .string()
    .nullable()
    .refine((val) => !ReservedSchema.safeParse(val).success),
})

const SmallSchema = z.int().max(2)

export const AccountSchema = z.object({
  name: z
    .string()
    .refine((val) => !ReservedSchema.safeParse(val).success, { error: 'reserved' })
    .exactOptional(),
  level: z
    .enum(['a', 'abc'])
    .refine((val) => !ReservedSchema.safeParse(val).success)
    .exactOptional(),
  size: z
    .any()
    .refine((val) => !SmallSchema.safeParse(val).success)
    .exactOptional(),
  owner: OwnerSchema.exactOptional(),
})

export type Account = z.infer<typeof AccountSchema>
