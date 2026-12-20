import * as z from 'zod'

type _Order = { name: string; legacyId?: never; coupon?: _Retired }

type _Retired = never

const Retired: z.ZodType<_Retired> = z.never()

export const Order: z.ZodType<_Order> = z.strictObject({
  name: z.string(),
  legacyId: z.never().exactOptional(),
  coupon: z.lazy(() => Retired).exactOptional(),
})

export type Order = z.infer<typeof Order>
