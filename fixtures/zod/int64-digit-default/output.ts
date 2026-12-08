import * as z from 'zod'

export const Digits = z.object({
  max: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .default(9223372036854775807n)
    .exactOptional(),
  ids: z
    .array(
      z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64()),
    )
    .default([9223372036854775807n, 1n])
    .exactOptional(),
  over: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .exactOptional(),
})

export type Digits = z.infer<typeof Digits>
