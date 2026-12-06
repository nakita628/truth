import { type } from 'arktype'

export const Config = type({ '[string]': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Config = typeof Config.infer
