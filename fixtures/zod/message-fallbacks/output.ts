import * as z from 'zod'

export const FallbacksSchema = z.object({
  tags: z
    .array(z.string(), { error: 'bad tags' })
    .min(1)
    .max(2, { error: 'too many tags' })
    .refine((val) => new globalThis.Set(val).size === val.length)
    .exactOptional(),
  name: z.string({ error: 'bad name' }).min(2).exactOptional(),
  code: z.string().min(2).exactOptional(),
})

export type Fallbacks = z.infer<typeof FallbacksSchema>
