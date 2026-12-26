import { scope } from 'arktype'

const types = scope({
  Order2Schema: [
    { 'note?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  OrderSchema: { order: 'Order2Schema' },
}).export()

export const OrderSchema = types.OrderSchema

export type Order = typeof OrderSchema.infer
