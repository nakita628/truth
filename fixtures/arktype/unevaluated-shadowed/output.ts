import { type } from 'arktype'

export const ShadowedSchema = type({
  'typed?': type({ 'a?': 'string' })
    .narrow((data) =>
      globalThis.Object.entries(data).every(
        ([key, value]) => ['a'].includes(key) || type('string').allows(value),
      ),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'open?': type({ 'a?': 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Shadowed = typeof ShadowedSchema.infer
