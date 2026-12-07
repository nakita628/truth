import { type } from 'arktype'

export const Guarded = type(type({ 'a?': 'string' })).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Guarded = typeof Guarded.infer
