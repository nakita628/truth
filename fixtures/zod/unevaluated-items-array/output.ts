import * as z from 'zod'

export const OrderSchema = z.object({
  lines: z.array(z.object({ sku: z.string() })).exactOptional(),
  none: z.array(z.never()).exactOptional(),
  closed: z.array(z.never()).exactOptional(),
  open: z.array(z.any()).exactOptional(),
  tagged: z
    .array(z.union([z.string(), z.number()]))
    .refine((val) => {
      const Schema = z.string()
      return val.some((item) => Schema.safeParse(item).success)
    })
    .exactOptional(),
  evaluated: z
    .intersection(
      z.array(z.any()),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!globalThis.Array.isArray(val)) return
        const result = z.array(z.string()).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
})

export type Order = z.infer<typeof OrderSchema>
