import { type } from 'arktype'

export const Config = type({ '[string]': 'string' }).narrow(
  (data, ctx) =>
    (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type Config = typeof Config.infer
