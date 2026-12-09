import { scope, type } from 'arktype'

const types = scope({
  D: [
    { 'text?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Item: [
    {
      'detail?': [
        'D',
        '&',
        [
          {
            comment: ['string', '=', 'N/A'],
            'id?': type('bigint | number.integer')
              .or(/^-?\d+$/)
              .pipe((data) => globalThis.BigInt(data))
              .narrow(
                (data, ctx) =>
                  (data >= -9223372036854775808n && data <= 9223372036854775807n) ||
                  ctx.mustBe('an int64'),
              ),
          },
          '&',
          [
            'object',
            ':',
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ],
        ],
      ],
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

export const Item = types.Item

export type Item = typeof Item.infer
