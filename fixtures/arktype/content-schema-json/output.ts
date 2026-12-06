import { type } from 'arktype'

export const StyleBag = type({ 'style?': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type StyleBag = typeof StyleBag.infer
