import { type } from 'arktype'

export const UserSchema = type({
  name: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 1 ||
      ctx.reject({
        code: 'minLength',
        rule: 1,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  email: 'string.email',
  'address?': type({ 'city?': 'string', 'zip?': type('string').and(/^\d{3}-\d{4}$/) }).and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  ),
})

export type User = typeof UserSchema.infer
