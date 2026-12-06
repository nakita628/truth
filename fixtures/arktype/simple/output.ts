import { type } from 'arktype'

export const Schema = type({ name: 'string', 'age?': 'number' }).narrow(
  (data, ctx) =>
    (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type Schema = typeof Schema.infer
