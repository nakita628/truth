import { type } from 'arktype'

export const StyleBag = type({ 'style?': 'string' }).narrow(
  (data, ctx) =>
    (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type StyleBag = typeof StyleBag.infer
