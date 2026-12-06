import { type } from 'arktype'

export const Shadowed = type({
  'typed?': type({ 'a?': 'string' })
    .narrow((data) =>
      Object.entries(data).every(
        ([key, value]) => ['a'].includes(key) || type('string').allows(value),
      ),
    )
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'open?': type({ 'a?': 'string' }).narrow(
    (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
}).narrow(
  (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type Shadowed = typeof Shadowed.infer
