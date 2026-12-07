import { type } from 'arktype'

export const Defaulted = type(
  type({ 'b?': 'unknown' })
    .narrow((data) => globalThis.Object.keys(data).length <= 1)
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
).and(
  type({ 'c?': 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
)

export type Defaulted = typeof Defaulted.infer
