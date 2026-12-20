import { scope } from 'arktype'

const types = scope({
  Retired: 'never',
  Order: [
    { name: 'string', 'legacyId?': 'never', 'coupon?': 'Retired', '+': 'reject' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Order = types.Order

export type Order = typeof Order.infer
