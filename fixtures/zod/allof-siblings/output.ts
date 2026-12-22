import * as z from 'zod'

export const BesideSchema = z.object({
  union: z
    .intersection(
      z.union([z.int(), z.string()]),
      z.any().refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 5),
    )
    .exactOptional(),
  filled: z.xor([z.int(), z.string()]).default(1).exactOptional(),
  text: z.string().min(1).exactOptional(),
  list: z
    .intersection(
      z.array(z.int()),
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success,
        ),
    )
    .exactOptional(),
})

export type Beside = z.infer<typeof BesideSchema>
