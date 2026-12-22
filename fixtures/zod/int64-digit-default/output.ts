import * as z from 'zod'

export const DigitsSchema = z.object({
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
  padded: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .default(9223372036854775807n)
    .exactOptional(),
  signed: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.uint64())
    .default(18446744073709551615n)
    .exactOptional(),
  whole: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .default(7n)
    .exactOptional(),
  negative: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.uint64())
    .exactOptional(),
  beyond: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .exactOptional(),
})

export type Digits = z.infer<typeof DigitsSchema>
