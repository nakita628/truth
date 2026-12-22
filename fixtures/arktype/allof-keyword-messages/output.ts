import { type } from 'arktype'

export const MessagedSchema = type({
  'n?': type('unknown')
    .narrow(
      (data, ctx) =>
        (typeof data !== 'number' && typeof data !== 'bigint') || data >= 5 || ctx.mustBe('low'),
    )
    .narrow(
      (data, ctx) =>
        (typeof data !== 'number' && typeof data !== 'bigint') || data <= 9 || ctx.mustBe('high'),
    ),
  's?': type('unknown').narrow(
    (data, ctx) =>
      ((typeof data !== 'string' || globalThis.Array.from(data).length >= 3) &&
        (typeof data !== 'string' || new globalThis.RegExp('^a').test(data))) ||
      ctx.mustBe('bad'),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Messaged = typeof MessagedSchema.infer
