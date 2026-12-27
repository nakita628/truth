import * as z from 'zod'

const IdSchema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

const NameSchema = z.string()

export const ProfileSchema = z.object({
  nickname: z
    .intersection(
      NameSchema,
      z.any().refine((val) => typeof val !== 'string' || globalThis.Array.from(val).length <= 3),
    )
    .exactOptional(),
  code: z
    .intersection(
      z.union([z.string(), z.null()]),
      z.any().refine((val) => typeof val !== 'string' || globalThis.Array.from(val).length >= 3),
    )
    .exactOptional(),
  count: z
    .intersection(
      z.xor([z.number(), z.null()]),
      z.any().refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val <= 3),
    )
    .exactOptional(),
  list: z
    .intersection(
      z.union([z.array(z.any()), z.null()]),
      z
        .any()
        .refine(
          (val) =>
            !globalThis.Array.isArray(val) || z.array(z.string()).min(2).safeParse(val).success,
        ),
    )
    .exactOptional(),
  unit: z
    .intersection(
      z.intersection(z.string(), z.enum(['a', 'b'])),
      z.union([
        z
          .any()
          .refine((val) => typeof val !== 'string' || z.string().min(1).safeParse(val).success),
        z
          .any()
          .refine((val) => typeof val !== 'string' || z.string().max(0).safeParse(val).success),
      ]),
    )
    .exactOptional(),
  kind: z.intersection(z.literal('a'), z.string()).exactOptional(),
  owner: z
    .unknown()
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !z
                .any()
                .refine(
                  (val) =>
                    !globalThis.Array.isArray(val) ||
                    z.array(z.any()).min(2).safeParse(val).success,
                )
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .pipe(z.union([IdSchema, z.array(z.any())]))
    .exactOptional(),
})

export type Profile = z.infer<typeof ProfileSchema>
