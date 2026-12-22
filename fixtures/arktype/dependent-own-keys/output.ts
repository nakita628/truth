import { type } from 'arktype'

export const OwnKeysSchema = type({
  'dep?': type({ 'a?': 'string' })
    .narrow(
      (data) =>
        !globalThis.Object.hasOwn(data, "it's") || globalThis.Object.hasOwn(data, 'back\\slash'),
    )
    .narrow(
      (data) =>
        !globalThis.Object.hasOwn(data, 'toString') || type({ x: 'number.integer' }).allows(data),
    )
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  'req?': type({ toString: 'unknown' })
    .narrow((data) => globalThis.Object.hasOwn(data, 'toString'))
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type OwnKeys = typeof OwnKeysSchema.infer
