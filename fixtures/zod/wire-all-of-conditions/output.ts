import * as z from 'zod'

export const FilterSchema = z.object({
  page: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int(),
    )
    .refine((val) => val !== 3)
    .exactOptional(),
  size: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int(),
    )
    .refine((val) => val !== 3)
    .refine(
      (val) =>
        !z.int().min(10).safeParse(val).success || z.int().multipleOf(5).safeParse(val).success,
    )
    .exactOptional(),
  from: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int().min(2),
    )
    .refine((val) => val !== 5)
    .refine(
      (val) =>
        !z.int().min(10).safeParse(val).success || z.int().multipleOf(5).safeParse(val).success,
    )
    .exactOptional(),
  id: z.coerce
    .bigint()
    .pipe(z.int64())
    .refine((val) => !z.bigint().max(globalThis.BigInt(2)).safeParse(val).success)
    .exactOptional(),
  level: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      ),
      z.stringbool(),
    ])
    .refine(
      (val) =>
        !z
          .intersection(
            z.any().refine(
              (val) =>
                !z
                  .any()
                  .refine(
                    (val) =>
                      typeof val !== 'number' || z.number().multipleOf(5).safeParse(val).success,
                  )
                  .safeParse(val).success,
            ),
            z
              .any()
              .refine((val) => (typeof val !== 'number' && typeof val !== 'bigint') || val >= 10),
          )
          .safeParse(val).success,
    )
    .exactOptional(),
  tags: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.array(
        z.preprocess(
          (val) =>
            typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
              ? globalThis.Number(val)
              : val,
          z.number().int(),
        ),
      ),
    )
    .refine(
      (val) =>
        !z
          .any()
          .refine(
            (val) =>
              !globalThis.Array.isArray(val) ||
              z
                .array(z.any())
                .refine((val) => {
                  const Schema = z.literal(3)
                  return val.some((item) => Schema.safeParse(item).success)
                })
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Filter = z.infer<typeof FilterSchema>
