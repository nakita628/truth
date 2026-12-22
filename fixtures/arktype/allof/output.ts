import { type } from 'arktype'

export const CombinedSchema = type(
  type({ name: 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
).and(type({ age: 'number' }))

export type Combined = typeof CombinedSchema.infer
