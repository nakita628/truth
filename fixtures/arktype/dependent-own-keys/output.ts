import { type } from 'arktype'

export const OwnKeys = type({
  'dep?': type({ 'a?': 'string' })
    .narrow((data) => !Object.hasOwn(data, "it's") || Object.hasOwn(data, 'back\\slash'))
    .narrow(
      (data) => !Object.hasOwn(data, 'toString') || type({ x: 'number.integer' }).allows(data),
    )
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'req?': type({ toString: 'unknown' }).narrow((data) => Object.hasOwn(data, 'toString')),
}).narrow(
  (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type OwnKeys = typeof OwnKeys.infer
