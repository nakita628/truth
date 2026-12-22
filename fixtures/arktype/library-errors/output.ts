import { type } from 'arktype'

export const BoundsSchema = type({
  'big?': type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
    .narrow((data, ctx) => data >= 5n || ctx.reject({ code: 'min', rule: 5 }))
    .narrow((data, ctx) => data <= 10n || ctx.reject({ code: 'max', rule: 10 }))
    .narrow((data, ctx) => data % 5n === 0n || ctx.reject({ code: 'divisor', rule: 5 })),
  'rate?': type('number')
    .narrow((data, ctx) => data >= 1 || ctx.reject({ code: 'min', rule: 1 }))
    .narrow((data, ctx) => data <= 9 || ctx.mustBe('too big'))
    .narrow(
      (data, ctx) =>
        ((q) =>
          globalThis.Math.abs(q - globalThis.Math.round(q)) <
          4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(
          data / 0.5,
        ) || ctx.reject({ code: 'divisor', rule: 0.5 }),
    ),
  'tags?': type('string[]')
    .narrow(
      (data: unknown[], ctx) => data.length >= 2 || ctx.reject({ code: 'minLength', rule: 2 }),
    )
    .narrow((data: unknown[], ctx) => data.length <= 3 || ctx.mustBe('too many')),
  'name?': type('string').narrow((data: string) => data.startsWith('a')),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Bounds = typeof BoundsSchema.infer
