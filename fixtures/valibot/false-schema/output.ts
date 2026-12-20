import * as v from 'valibot'

type _Order = { name: string; legacyId?: never; coupon?: _Retired }

type _Retired = never

const Retired: v.GenericSchema<unknown, _Retired> = v.never()

export const Order: v.GenericSchema<unknown, _Order> = v.strictObject({
  name: v.string(),
  legacyId: v.exactOptional(v.never()),
  coupon: v.exactOptional(v.lazy(() => Retired)),
})

export type OrderOutput = v.InferOutput<typeof Order>
