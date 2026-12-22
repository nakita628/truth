import * as z from 'zod'

export const FallbacksSchema = z.object({
  count: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .catch(7n),
  level: z.int().prefault(3),
  mode: z.enum(['a', 'b']).exactOptional(),
})

export type Fallbacks = z.infer<typeof FallbacksSchema>
