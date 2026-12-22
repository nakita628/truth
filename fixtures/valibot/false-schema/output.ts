import * as v from 'valibot'

const RetiredSchema = v.never()

export const OrderSchema = v.strictObject({
  name: v.string(),
  legacyId: v.exactOptional(v.never()),
  coupon: v.exactOptional(RetiredSchema),
})

export type Order = v.InferOutput<typeof OrderSchema>
