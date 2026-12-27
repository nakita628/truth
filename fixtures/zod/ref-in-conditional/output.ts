import * as z from 'zod'

const ShortSchema = z.string().max(2)

export const ParcelSchema = z.object({
  code: z
    .string()
    .min(1)
    .nullable()
    .refine(
      (val) =>
        !ShortSchema.safeParse(val).success ||
        z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'string') return
            const result = z.string().regex(/^x/).safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  size: z
    .enum(["child's", 'xs', 's', 'large'])
    .refine(
      (val) => !ShortSchema.safeParse(val).success || z.string().regex(/^x/).safeParse(val).success,
    )
    .exactOptional(),
})

export type Parcel = z.infer<typeof ParcelSchema>
