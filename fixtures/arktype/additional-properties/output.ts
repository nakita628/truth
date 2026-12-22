import { type } from 'arktype'

export const ConfigSchema = type({ '[string]': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Config = typeof ConfigSchema.infer
