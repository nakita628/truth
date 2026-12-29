import * as z from 'zod'

export const RequestSchema = z.object({
  all: z
    .intersection(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      }),
      z.object({ limit: z.int() }),
    )
    .exactOptional(),
  any: z
    .intersection(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      }),
      z.union([z.object({ limit: z.int() }), z.object({ cursor: z.string() })]),
    )
    .exactOptional(),
  one: z
    .intersection(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      }),
      z.xor([z.object({ limit: z.int() }), z.object({ cursor: z.string() })]),
    )
    .exactOptional(),
  member: z
    .intersection(
      z.object({ limit: z.int() }),
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      }),
    )
    .exactOptional(),
  filled: z
    .intersection(
      z.object({
        id: z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
      }),
      z.object({ limit: z.int() }),
    )
    .default({ id: 1n, limit: 2 })
    .exactOptional(),
})

export type RequestType = z.infer<typeof RequestSchema>
