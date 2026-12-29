import * as z from 'zod'

export const LimitsSchema = z.object({
  amount: z
    .intersection(
      z.union([z.string(), z.number()]),
      z
        .any()
        .refine(
          (val) =>
            !z.string().safeParse(val).success ||
            z
              .any()
              .check((ctx) => {
                const val = ctx.value
                if (typeof val !== 'string') return
                const result = z
                  .string()
                  .regex(/^[0-9]+$/)
                  .safeParse(val)
                if (!result.success) {
                  for (const issue of result.error.issues) {
                    ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                  }
                }
              })
              .safeParse(val).success,
          { error: 'digits only' },
        )
        .refine(
          (val) =>
            z.string().safeParse(val).success ||
            z
              .any()
              .check((ctx) => {
                const val = ctx.value
                if (typeof val !== 'number') return
                const result = z.number().min(0).safeParse(val)
                if (!result.success) {
                  for (const issue of result.error.issues) {
                    ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                  }
                }
              })
              .safeParse(val).success,
          { error: 'not below zero' },
        ) as z.ZodType<unknown>,
    )
    .exactOptional(),
  size: z
    .union([z.literal('s'), z.literal('xl'), z.literal(1), z.literal(20)])
    .refine(
      (val) =>
        !z.number().safeParse(val).success ||
        z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'number') return
            const result = z.number().max(9).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  note: z
    .any()
    .refine(
      (val) =>
        !z.string().safeParse(val).success ||
        z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'string') return
            const result = z.string().min(2).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  contact: z
    .intersection(
      z.union([z.string(), z.object({ phone: z.string().exactOptional() })]),
      z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
        const result = z
          .looseObject({})
          .refine(
            (val) =>
              !z.object({}).safeParse(val).success ||
              z
                .object({
                  phone: z.any().check((ctx) => {
                    const val = ctx.value
                    if (typeof val !== 'string') return
                    const result = z.string().min(3).safeParse(val)
                    if (!result.success) {
                      for (const issue of result.error.issues) {
                        ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                      }
                    }
                  }),
                })
                .safeParse(val).success,
          )
          .safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
})

export type Limits = z.infer<typeof LimitsSchema>
