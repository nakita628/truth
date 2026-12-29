import { scope, type } from 'arktype'

const $ = scope({
  CodeSchema: type('unknown').narrow(
    (data): boolean =>
      typeof data !== 'object' ||
      data === null ||
      globalThis.Array.isArray(data) ||
      $.type({ code: 'unknown' }).allows(data),
  ),
  SeqSchema: [
    {
      'seq?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  RequestSchema: [
    {
      'first?': [
        [
          'unknown',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow(
                (data: unknown): boolean =>
                  !type('unknown')
                    .narrow(
                      (data): boolean =>
                        typeof data !== 'object' ||
                        data === null ||
                        globalThis.Array.isArray(data) ||
                        $.type({ code: 'unknown' }).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        [
          [
            {
              'seq?': type('bigint | number.integer')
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
          '&',
          [
            { 'code?': 'unknown' },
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
      ],
      'last?': [
        [
          'unknown',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow(
                (data: unknown): boolean =>
                  !type('unknown')
                    .narrow(
                      (data): boolean =>
                        typeof data !== 'object' ||
                        data === null ||
                        globalThis.Array.isArray(data) ||
                        $.type({ code: 'unknown' }).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        [
          [
            {
              'seq?': type('bigint | number.integer')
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
          '&',
          [
            { 'code?': 'unknown' },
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
      ],
      'named?': [
        [
          'unknown',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow((data: unknown): boolean => !$.type('CodeSchema').allows(data))
              .allows(data),
        ],
        '|>',
        [
          'SeqSchema',
          '&',
          [
            { 'code?': 'unknown' },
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
      ],
      'either?': [
        [
          'unknown',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow(
                (data: unknown): boolean =>
                  !$.type([
                    type('unknown').narrow(
                      (data): boolean =>
                        typeof data !== 'object' ||
                        data === null ||
                        globalThis.Array.isArray(data) ||
                        $.type({ code: 'unknown' }).allows(data),
                    ),
                    '|',
                    type('unknown').narrow(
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
                    ),
                  ]).allows(data),
              )
              .allows(data),
        ],
        '|>',
        [
          [
            {
              'seq?': type('bigint | number.integer')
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
          '&',
          [
            { 'code?': 'unknown', 'name?': 'unknown' },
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

export const RequestSchema = types.RequestSchema

export type RequestType = typeof RequestSchema.infer
