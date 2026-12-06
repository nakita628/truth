import { type } from 'arktype'

export const Account = type({ 'name?': 'string', 'password?': 'string' }).narrow(
  (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type Account = typeof Account.infer
