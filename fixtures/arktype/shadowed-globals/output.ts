import { type } from 'arktype'

export const ObjectSchema = type({ 'a?': 'string', 'b?': 'number.integer' })
  .narrow((data) => globalThis.Object.keys(data).length >= 1)
  .narrow((data) => !globalThis.Object.hasOwn(data, 'a') || globalThis.Object.hasOwn(data, 'b'))
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type ObjectType = typeof ObjectSchema.infer
