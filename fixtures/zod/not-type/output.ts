import * as z from 'zod'

export const Schema = z.object({
  review_target: z
    .union([
      z
        .string()
        .min(1)
        .max(96)
        .refine(
          (val) =>
            !z
              .any()
              .check((ctx) => {
                const val = ctx.value
                if (typeof val !== 'string') return
                const result = z
                  .string()
                  .regex(/[^A-Za-z0-9_]/u)
                  .safeParse(val)
                if (!result.success) {
                  for (const issue of result.error.issues) {
                    ctx.issues.push({ ...issue, input: ctx.value, continue: true })
                  }
                }
              })
              .safeParse(val).success,
        ),
      z.null(),
    ])
    .exactOptional(),
  id: z
    .string()
    .nullable()
    .refine((val) => val === null || !['root'].includes(val)),
})

export type Schema = z.infer<typeof Schema>
