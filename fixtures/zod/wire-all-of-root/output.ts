import * as z from 'zod'

export const SearchSchema = z
  .looseObject({
    page: z
      .preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      )
      .exactOptional(),
    sort: z.string().exactOptional(),
  })
  .refine(
    (val) =>
      !z
        .object({
          page: z
            .any()
            .refine((val) => typeof val !== 'number' || z.number().min(2).safeParse(val).success),
        })
        .safeParse(val).success ||
      z
        .any()
        .refine(
          (val) =>
            typeof val !== 'object' ||
            val === null ||
            globalThis.Array.isArray(val) ||
            z
              .looseObject({})
              .refine((val) => ['sort'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val).success,
        )
        .safeParse(val).success,
  )
  .refine(
    (val) =>
      !z
        .any()
        .refine(
          (val) =>
            typeof val !== 'object' ||
            val === null ||
            globalThis.Array.isArray(val) ||
            z
              .looseObject({})
              .refine((val) =>
                ['cursor', 'page'].every((key) => globalThis.Object.hasOwn(val, key)),
              )
              .safeParse(val).success,
        )
        .safeParse(val).success,
  )

export type Search = z.infer<typeof SearchSchema>
