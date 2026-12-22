import { type } from 'arktype'

export const GuardedSchema = type(type({ 'a?': 'string' })).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Guarded = typeof GuardedSchema.infer
