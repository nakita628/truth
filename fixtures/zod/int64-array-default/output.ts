import * as z from 'zod'

export const IdsSchema = z.object({
  ids: z
    .array(
      z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64()),
    )
    .default([4n, 5n])
    .exactOptional(),
  nullable: z
    .union([
      z.array(
        z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      ),
      z.null(),
    ])
    .default([7n])
    .exactOptional(),
  rows: z
    .array(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .exactOptional(),
      }),
    )
    .default([{ id: 1n }])
    .exactOptional(),
})

export type Ids = z.infer<typeof IdsSchema>
