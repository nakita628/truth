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
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.string()).safeParse(val).success,
        ),
    )
    .exactOptional(),
})

export type Order = z.infer<typeof OrderSchema>
