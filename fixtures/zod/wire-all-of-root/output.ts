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
          page: z.any().check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'number') return
            const result = z.number().min(2).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          }),
        })
        .safeParse(val).success ||
      z
        .any()
        .check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
          const result = z
            .looseObject({})
            .refine((val) => ['sort'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        })
        .safeParse(val).success,
  )
  .refine(
    (val) =>
      !z
        .any()
        .check((ctx) => {
          const val = ctx.value
          if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
          const result = z
            .looseObject({})
            .refine((val) => ['cursor', 'page'].every((key) => globalThis.Object.hasOwn(val, key)))
            .safeParse(val)
          if (!result.success) {
            for (const issue of result.error.issues) {
              ctx.issues.push({ ...issue, input: ctx.value, continue: true })
            }
          }
        })
        .safeParse(val).success,
  )

export type Search = z.infer<typeof SearchSchema>
