import { scope, type } from 'arktype'

const $ = scope({
  OrderIdSchema: type('bigint | number.integer')
    .or(/^-?\d+$/)
    .pipe((data) => globalThis.BigInt(data))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
  BatchSchema: [
    {
      'ids?': [
        'OrderIdSchema[]',
        ':',
        (data: unknown[]): boolean => data.some((item) => $.type('3').allows(item)),
      ],
      'others?': [
        'OrderIdSchema[]',
        ':',
        (data: unknown): boolean =>
          !type('unknown')
            .narrow(
              (data): boolean =>
                !globalThis.Array.isArray(data) ||
                $.type([
                  'unknown[]',
                  ':',
                  (data: unknown[]): boolean => data.some((item) => $.type('3').allows(item)),
                ]).allows(data),
            )
            .allows(data),
      ],
      'owner?': [
        [
          { 'id?': 'OrderIdSchema', 'name?': 'string' },
          ':',
          (data): boolean =>
            !$.type({ id: '3' }).allows(data) ||
            type('unknown')
              .narrow(
                (data): boolean =>
                  typeof data !== 'object' ||
                  data === null ||
                  globalThis.Array.isArray(data) ||
                  $.type([
                    { name: 'unknown' },
                    '&',
                    [
                      'object',
                      ':',
                      (data, ctx) =>
                        (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                        ctx.mustBe('an object'),
                    ],
                  ]).allows(data),
              )
              .allows(data),
        ],
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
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
})

const types = $.export()

export const BatchSchema = types.BatchSchema

export type Batch = typeof BatchSchema.infer
