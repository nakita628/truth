import * as z from 'zod'

export const TransformedSchema = z.intersection(
  z.object({ a: z.string() }),
  z.union([
    z.object({
      id: z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64())
        .exactOptional(),
    }),
  ]),
)

export type Transformed = z.infer<typeof TransformedSchema>
