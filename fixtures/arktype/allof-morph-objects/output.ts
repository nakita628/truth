import { type } from 'arktype'

export const Both = type(
  type({
    'a?': type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow(
        (data, ctx) =>
          (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe('an int64'),
      ),
  }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
).and(
  type({
    'b?': type('bigint | number.integer')
      .or(/^-?\d+$/)
      .pipe((data) => globalThis.BigInt(data))
      .narrow(
        (data, ctx) =>
          (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe('an int64'),
      ),
  }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
)

export type Both = typeof Both.infer
