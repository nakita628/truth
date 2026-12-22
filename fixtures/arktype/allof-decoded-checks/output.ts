import { scope, type } from 'arktype'

const types = scope({
  IdSchema: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  NameSchema: 'string',
  OrderSchema: {
    id: [
      'IdSchema',
      '=>',
      (data, ctx) =>
        !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 5)
          ? ctx.error('valid according to an anonymous predicate')
          : data,
    ],
    'bounded?': [
      'IdSchema',
      '=>',
      (data, ctx) =>
        !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 5)
          ? ctx.error('at least 5')
          : !((typeof data !== 'number' && typeof data !== 'bigint') || data <= 9)
            ? ctx.error('valid according to an anonymous predicate')
            : data,
    ],
    'name?': [
      'NameSchema',
      '&',
      type('unknown').narrow(
        (data) => typeof data !== 'string' || globalThis.Array.from(data).length <= 3,
      ),
    ],
  },
}).export()

export const OrderSchema = types.OrderSchema

export type Order = typeof OrderSchema.infer
