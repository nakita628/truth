import { scope, type } from 'arktype'

const types = scope({
  DSchema: [
    { 'text?': 'string' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  ItemSchema: [
    {
      'detail?': [
        'DSchema',
        '&',
        [
          {
            'comment?': 'string',
            'id?': type('bigint | number.integer')
              .or(/^-?\d+$/)
              .pipe((data) => globalThis.BigInt(data))
              .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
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

export const ItemSchema = types.ItemSchema

export type Item = typeof ItemSchema.infer
