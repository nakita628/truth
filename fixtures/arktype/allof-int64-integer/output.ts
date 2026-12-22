import { scope, type } from 'arktype'

const types = scope({
  Int64Schema: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  AmountsSchema: [
    {
      'inline?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
        .narrow((data, ctx) => data >= 0n || ctx.reject({ code: 'min', rule: 0 })),
      'ref?': [
        'Int64Schema',
        '=>',
        (data, ctx) =>
          !((typeof data !== 'number' && typeof data !== 'bigint') || data >= 0)
            ? ctx.error('valid according to an anonymous predicate')
            : data,
      ],
      'plain?': 'Int64Schema',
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

export const AmountsSchema = types.AmountsSchema

export type Amounts = typeof AmountsSchema.infer
