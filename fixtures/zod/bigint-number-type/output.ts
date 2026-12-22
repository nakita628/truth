import * as z from 'zod'

export const CounterSchema = z.object({
  mixed: z.number().default(5).exactOptional(),
  text: z.number().default(7).exactOptional(),
  big: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .default(5n)
    .exactOptional(),
})

export type Counter = z.infer<typeof CounterSchema>
