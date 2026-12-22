import * as z from 'zod'

const Int64Schema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

export const AmountsSchema = z.object({
  inline: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64().min(0n))
    .default(3n)
    .exactOptional(),
  ref: Int64Schema.refine(
    (val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 0,
  ).exactOptional(),
  plain: Int64Schema.exactOptional(),
})

export type Amounts = z.infer<typeof AmountsSchema>
