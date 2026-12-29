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
                  .check((ctx) => {
                    const val = ctx.value
                    if (typeof val !== 'number') return
                    const result = z.number().multipleOf(5).safeParse(val)
                    if (!result.success) {
                      for (const issue of result.error.issues) {
                        ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                      }
                    }
                  })
                  .safeParse(val).success,
            ) as z.ZodType<unknown>,
            z.any().check((ctx) => {
              const val = ctx.value
              if (!((typeof val !== 'number' && typeof val !== 'bigint') || val >= 10)) {
                ctx.issues.push({
                  code: 'too_small',
                  origin: typeof val,
                  minimum: 10,
                  inclusive: true,
                  input: val,
                  continue: true,
                })
              }
            }) as z.ZodType<unknown>,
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
          .check((ctx) => {
            const val = ctx.value
            if (!globalThis.Array.isArray(val)) return
            const result = z
              .array(z.any())
              .refine((val) => {
                const Schema = z.literal(3)
                return val.some((item) => Schema.safeParse(item).success)
              })
              .safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Filter = z.infer<typeof FilterSchema>
