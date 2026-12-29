import { scope, type } from 'arktype'

const $ = scope({
  PetSchema: [
    {
      'id?': type('bigint | number.integer')
        .or(/^-?\d+$/)
        .pipe((data) => globalThis.BigInt(data))
        .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
      'name?': 'string',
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
                        $.type({ id: 'unknown' }).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        [
          {
            'id?': type('bigint | number.integer')
              .or(/^-?\d+$/)
              .pipe((data) => globalThis.BigInt(data))
              .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
            'name?': 'string',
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
                        $.type({ id: 'unknown' }).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        [
          {
            'id?': type('bigint | number.integer')
              .or(/^-?\d+$/)
              .pipe((data) => globalThis.BigInt(data))
              .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n),
            'name?': 'string',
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
      'named?': [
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
                        $.type({ id: 'unknown' }).allows(data),
                    )
                    .allows(data),
              )
              .allows(data),
        ],
        '|>',
        'PetSchema',
      ],
      'count?': [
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
                        $.type([
                          [{}, ':', (data) => globalThis.Object.keys(data).length >= 2],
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
              )
              .allows(data),
        ],
        '|>',
        'PetSchema',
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
                        $.type({ id: 'unknown' }).allows(data),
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
        'PetSchema',
      ],
      'nested?': [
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
              )
              .allows(data),
        ],
        '|>',
        [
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
                          $.type({ id: 'unknown' }).allows(data),
                      )
                      .allows(data),
                )
                .allows(data),
          ],
          '|>',
          'PetSchema',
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
