import * as z from 'zod'

const DSchema = z.object({ text: z.string().exactOptional() })

export const ItemSchema = z.object({
  detail: z
    .intersection(
      DSchema,
      z.object({
        comment: z.string().default('N/A').exactOptional(),
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
      }),
    )
    .exactOptional(),
})

export type Item = z.infer<typeof ItemSchema>
