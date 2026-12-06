import { type } from 'arktype'

export const OwnKeys = type({
  'dep?': type({ 'a?': 'string' })
    .narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    )
    .narrow((data) => !Object.hasOwn(data, "it's") || Object.hasOwn(data, 'back\\slash'))
    .narrow(
      (data) => !Object.hasOwn(data, 'toString') || type({ x: 'number.integer' }).allows(data),
    ),
  'req?': type({ toString: 'unknown' }).narrow((data) => Object.hasOwn(data, 'toString')),
}).narrow(
  (data, ctx) =>
    (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type OwnKeys = typeof OwnKeys.infer
