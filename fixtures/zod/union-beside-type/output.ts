import * as z from 'zod'

export const BesideSchema = z.object({
  batch: z
    .intersection(
      z.array(z.object({ sku: z.string() })).min(1),
      z.union([
        z
          .any()
          .refine(
            (val) =>
              !globalThis.Array.isArray(val) || z.array(z.any()).max(1).safeParse(val).success,
          ),
        z
          .any()
          .refine(
            (val) =>
              !globalThis.Array.isArray(val) || z.array(z.any()).min(3).safeParse(val).success,
          ),
      ]),
    )
    .exactOptional(),
  code: z
    .intersection(
      z.string({ error: 'a code' }),
      z.xor(
        [
          z
            .any()
            .refine((val) => typeof val !== 'string' || z.string().max(1).safeParse(val).success),
          z
            .any()
            .refine((val) => typeof val !== 'string' || z.string().min(3).safeParse(val).success),
        ],
        { error: 'a code' },
      ),
    )
    .exactOptional(),
  level: z
    .intersection(
      z.int(),
      z.union([
        z
          .any()
          .refine((val) => typeof val !== 'number' || z.number().min(10).safeParse(val).success),
        z
          .any()
          .refine((val) => typeof val !== 'number' || z.number().max(0).safeParse(val).success),
      ]),
    )
    .exactOptional(),
  label: z.intersection(z.xor([z.literal('cover'), z.boolean()]), z.string()).exactOptional(),
  kind: z.xor([z.literal('a'), z.literal('b')]).exactOptional(),
})

export type Beside = z.infer<typeof BesideSchema>
