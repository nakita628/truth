import { type } from 'arktype'

export const Address = type({ 'country?': 'string' })
  .narrow(
    (data) =>
      !type({ 'country?': "'JP'" })
        .narrow(
          (data, ctx) =>
            (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
        )
        .allows(data) ||
      type({ postalCode: type('string').and(/^[0-9]{3}-[0-9]{4}$/) }).allows(data),
  )
  .narrow(
    (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  )

export type Address = typeof Address.infer
