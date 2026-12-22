import { type } from 'arktype'

export const AccountSchema = type({ 'name?': 'string', 'password?': 'string' }).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Account = typeof AccountSchema.infer
