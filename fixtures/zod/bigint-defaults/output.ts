import * as z from 'zod'

const BigSchema = z.bigint()

export const LimitsSchema = z.object({
  between: z
    .bigint()
    .min(globalThis.BigInt(1))
    .gt(globalThis.BigInt(5))
    .max(globalThis.BigInt(10))
    .lt(globalThis.BigInt(8))
    .exactOptional(),
  large: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .default(9007199254740992n)
    .exactOptional(),
  level: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.union([z.literal(9007199254740992n), z.literal(2n)]))
    .exactOptional(),
  big: BigSchema.default(globalThis.BigInt(5)).exactOptional(),
  maybe: z.union([BigSchema, z.null()]).default(globalThis.BigInt(6)).exactOptional(),
})

export type Limits = z.infer<typeof LimitsSchema>
