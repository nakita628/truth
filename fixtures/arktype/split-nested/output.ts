import { type } from 'arktype'

export const OrderSchema = type({
  id: 'number.integer',
  customer: type({
    name: 'string',
    email: 'string.email',
    'address?': type({ street: 'string', city: 'string' }),
  }),
  status: "'pending' | 'shipped' | 'delivered'",
})

export type Order = typeof OrderSchema.infer
