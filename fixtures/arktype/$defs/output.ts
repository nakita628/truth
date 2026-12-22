import { scope } from 'arktype'

const types = scope({
  AddressSchema: { street: 'string', city: 'string' },
  UserSchema: [
    { name: 'string', 'address?': 'AddressSchema' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const UserSchema = types.UserSchema

export type User = typeof UserSchema.infer
