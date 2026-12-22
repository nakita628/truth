import { type } from 'arktype'

export const UserSchema = type({
  name: 'string',
  'address?': type({ street: 'string', city: 'string', 'zip?': 'string' }),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type User = typeof UserSchema.infer
