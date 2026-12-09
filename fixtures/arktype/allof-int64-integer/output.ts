import { scope, type } from 'arktype'

const types = scope({
  Int64: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow(
      (data, ctx) =>
        (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe('an int64'),
    ),
  Amounts: [
    {
      inline: [
        type('bigint | number.integer')
          .or(/^-?\d+$/)
          .pipe((data) => globalThis.BigInt(data))
          .narrow(
            (data, ctx) =>
              (data >= -9223372036854775808n && data <= 9223372036854775807n) ||
              ctx.mustBe('an int64'),
          )
          .narrow((data, ctx) => data >= 0n || ctx.mustBe('at least 0')),
        '=',
        3,
      ],
      'ref?': [
        'Int64',
        '=>',
        (data, ctx) =>
          !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 0)
            ? ctx.error('valid according to an anonymous predicate')
            : data,
      ],
      'plain?': 'Int64',
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const Amounts = types.Amounts

export type Amounts = typeof Amounts.infer
