import { type } from 'arktype'

export const User = type({
  name: 'string',
  'address?': type({ street: 'string', city: 'string', 'zip?': 'string' }),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type User = typeof User.infer
