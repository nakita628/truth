import { type } from 'arktype'

export const TransformedSchema = type(type({ a: 'string' })).and(
  type({
    'id?': type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
)

export type Transformed = typeof TransformedSchema.infer
