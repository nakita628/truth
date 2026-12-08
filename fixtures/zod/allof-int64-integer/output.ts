import * as z from 'zod'

type _Amounts = { inline?: bigint; ref?: _Int64; plain?: _Int64 }

type _Int64 = bigint

const Int64: z.ZodType<_Int64> = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

export const Amounts: z.ZodType<_Amounts> = z.object({
  inline: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64().min(0n))
    .default(3n)
    .exactOptional(),
  ref: z
    .lazy(() => Int64)
    .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 0)
    .exactOptional(),
  plain: z.lazy(() => Int64).exactOptional(),
})

export type Amounts = z.infer<typeof Amounts>
