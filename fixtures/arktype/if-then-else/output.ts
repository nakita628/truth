import { type } from 'arktype'

export const AddressSchema = type({ 'country?': 'string' })
  .narrow(
    (data) =>
      !type({ 'country?': "'JP'" }).allows(data) ||
      type({ postalCode: type('string').and(/^[0-9]{3}-[0-9]{4}$/) }).allows(data),
  )
  .and(
    type('object').narrow(
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  )

export type Address = typeof AddressSchema.infer
