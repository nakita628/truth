import * as z from 'zod'

export const AmountSchema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())
  .refine((val) => ![0n].includes(val))

export type Amount = z.infer<typeof AmountSchema>
