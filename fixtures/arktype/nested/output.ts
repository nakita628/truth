import { type } from 'arktype'

export const OrderSchema = type({
  id: 'number.integer',
  customer: type({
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
  }),
  items: type(
    type({ name: 'string', price: 'number >= 0', quantity: 'number.integer >= 1' }),
  ).array(),
  status: "'pending' | 'confirmed' | 'shipped' | 'delivered'",
})

export type Order = typeof OrderSchema.infer
