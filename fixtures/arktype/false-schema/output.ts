import { scope } from 'arktype'

const types = scope({
  RetiredSchema: 'never',
  OrderSchema: [
    { name: 'string', 'legacyId?': 'never', 'coupon?': 'RetiredSchema', '+': 'reject' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const OrderSchema = types.OrderSchema

export type Order = typeof OrderSchema.infer
