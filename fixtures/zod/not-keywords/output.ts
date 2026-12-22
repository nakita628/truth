import * as z from 'zod'

export const NotsSchema = z.object({
  short: z
    .any()
    .refine((val) => !z.string().max(1).safeParse(val).success)
    .exactOptional(),
  name: z
    .string()
    .refine((val) => !z.literal('root').safeParse(val).success)
    .exactOptional(),
  small: z
    .any()
    .refine((val) => !z.number().min(0).safeParse(val).success)
    .exactOptional(),
})

export type Nots = z.infer<typeof NotsSchema>
