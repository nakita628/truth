import { type } from 'arktype'

export const OrderSchema = type({
  'lines?': type(type({ sku: 'string' })).array(),
  'none?': type([]),
  'closed?': type([]),
  'open?': 'unknown[]',
  'tagged?': type('string | number')
    .array()
    .narrow((data: unknown[]) => data.some((item) => type('string').allows(item))),
  'evaluated?': type('unknown[]').and(
    type('unknown').narrow(
      (data) => !globalThis.Array.isArray(data) || type('string[]').allows(data),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Order = typeof OrderSchema.infer
