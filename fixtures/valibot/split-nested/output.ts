import * as v from 'valibot'

export const OrderSchema = v.object({
  id: v.pipe(v.number(), v.integer()),
  customer: v.object({
    name: v.string(),
    email: v.pipe(v.string(), v.email()),
    address: v.exactOptional(v.object({ street: v.string(), city: v.string() })),
  }),
  status: v.picklist(['pending', 'shipped', 'delivered']),
})

export type Order = v.InferOutput<typeof OrderSchema>
