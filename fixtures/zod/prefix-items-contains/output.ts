import * as z from 'zod'

export const RowSchema = z.object({
  open: z
    .tuple([z.int().optional()], z.unknown())
    .refine((val) => {
      const Schema = z.literal(3)
      return val.some((item) => Schema.safeParse(item).success)
    })
    .exactOptional(),
  rest: z
    .tuple([z.int().optional()], z.int())
    .refine((val) => {
      const Schema = z.any().check((ctx) => {
        const val = ctx.value
        if (typeof val !== 'number') return
        const result = z.number().min(5).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      })
      return val.filter((item) => Schema.safeParse(item).success).length >= 2
    })
    .exactOptional(),
  closed: z
    .tuple([z.int(), z.int()])
    .refine((val) => {
      const Schema = z.literal(0)
      return val.filter((item) => Schema.safeParse(item).success).length >= 1
    })
    .refine((val) => {
      const Schema = z.literal(0)
      return val.filter((item) => Schema.safeParse(item).success).length <= 1
    })
    .exactOptional(),
  ids: z
    .tuple(
      [
        z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64())
          .optional(),
      ],
      z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64()),
    )
    .refine((val) => {
      const Schema = z.bigint().min(globalThis.BigInt(3)).max(globalThis.BigInt(3))
      return val.some((item) => Schema.safeParse(item).success)
    })
    .exactOptional(),
})

export type Row = z.infer<typeof RowSchema>
