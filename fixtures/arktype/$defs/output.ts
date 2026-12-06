import { scope } from 'arktype'

const types = scope({
  Address: { street: 'string', city: 'string' },
  User: [
    { name: 'string', 'address?': 'Address' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const User = types.User

export type User = typeof User.infer
