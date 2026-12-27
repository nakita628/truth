import * as z from 'zod'

export const QuerySchema = z
  .looseObject({
    page: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .refine((val) => !z.int().max(2).safeParse(val).success)
      .exactOptional(),
    size: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .refine(
        (val) =>
          !z.int().min(10).safeParse(val).success || z.int().multipleOf(5).safeParse(val).success,
        { error: 'step of 5' },
      )
      .exactOptional(),
    tags: z
      .preprocess(
        (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
        z.array(z.string()),
      )
      .refine((val) => !z.array(z.any()).max(1).safeParse(val).success)
      .exactOptional(),
    ids: z
      .preprocess(
        (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
        z
          .array(
            z.preprocess(
              (val) =>
                typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
                  ? globalThis.Number(val)
                  : val,
              z.number().int(),
            ),
          )
          .refine((val) => {
            const Schema = z.int().min(5)
            return val.some((item) => Schema.safeParse(item).success)
          }),
      )
      .exactOptional(),
    limit: z
      .union([
        z.preprocess(
          (val) =>
            typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
              ? globalThis.Number(val)
              : val,
          z.number().int(),
        ),
        z.stringbool(),
      ])
      .refine((val: unknown) => val !== 0)
      .exactOptional(),
    from: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .exactOptional(),
    to: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .exactOptional(),
  })
  .refine(
    (val) =>
      !globalThis.Object.hasOwn(val, 'from') ||
      z.object({ to: z.int().min(5).exactOptional() }).safeParse(val).success,
  )

export type Query = z.infer<typeof QuerySchema>
