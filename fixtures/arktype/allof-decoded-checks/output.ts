import { scope, type } from 'arktype'

const types = scope({
  Id: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow(
      (data, ctx) =>
        (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe('an int64'),
    ),
  Name: 'string',
  Order: {
    id: [
      'Id',
      '=>',
      (data, ctx) =>
        !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 5)
          ? ctx.error('valid according to an anonymous predicate')
          : data,
    ],
    'bounded?': [
      'Id',
      '=>',
      (data, ctx) =>
        !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 5)
          ? ctx.error('at least 5')
          : !((typeof data !== 'number' && typeof data !== 'bigint') || data <= 9)
            ? ctx.error('valid according to an anonymous predicate')
            : data,
    ],
    'name?': [
      'Name',
      '&',
      type('unknown').narrow(
        (data) => typeof data !== 'string' || globalThis.Array.from(data).length <= 3,
      ),
    ],
  },
}).export()

export const Order = types.Order

export type Order = typeof Order.infer
