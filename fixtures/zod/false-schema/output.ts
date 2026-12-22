import * as z from 'zod'

const RetiredSchema = z.never()

export const OrderSchema = z.strictObject({
  name: z.string(),
  legacyId: z.never().exactOptional(),
  coupon: RetiredSchema.exactOptional(),
})

export type Order = z.infer<typeof OrderSchema>
