import { scope, type } from 'arktype'

const $ = scope({
  EndSchema: {
    'to?': type('string')
      .pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      })
      .to('number.integer >= 5'),
  },
  NameSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length <= 3 ||
      ctx.reject({
        code: 'maxLength',
        rule: 3,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  QuerySchema: [
    {
      'tags?': [
        [
          [
            'unknown',
            '=>',
            (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
          ],
          '|>',
          'string[]',
        ],
        '|>',
        [
          'string[]',
          ':',
          (data: unknown): boolean =>
            !type('unknown')
              .narrow(
                (data): boolean =>
                  !globalThis.Array.isArray(data) ||
                  $.type(['unknown[]', '&', 'unknown[] <= 1']).allows(data),
              )
              .allows(data),
        ],
      ],
      'names?': [
        [
          [
            'unknown',
            '=>',
            (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
          ],
          '|>',
          'NameSchema[]',
        ],
        '|>',
        [
          type(
            type('string').narrow(
              (data, ctx) =>
                globalThis.Array.from(data).length <= 3 ||
                ctx.reject({
                  code: 'maxLength',
                  rule: 3,
                  actual: globalThis.String(globalThis.Array.from(data).length),
                }),
            ),
          ).array(),
          ':',
          (data: unknown): boolean =>
            !$.type(['unknown[]', '&', 'unknown[] >= 2']).allows(data) ||
            $.type(['unknown[]', '&', 'unknown[] <= 2']).allows(data),
        ],
      ],
      'from?': type('string').pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      }),
      'to?': type('string').pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      }),
    },
    '|>',
    [
      [
        {
          'tags?': [
            'string[]',
            ':',
            (data: unknown): boolean =>
              !type('unknown')
                .narrow(
                  (data): boolean =>
                    !globalThis.Array.isArray(data) ||
                    $.type(['unknown[]', '&', 'unknown[] <= 1']).allows(data),
                )
                .allows(data),
          ],
          'names?': [
            type(
              type('string').narrow(
                (data, ctx) =>
                  globalThis.Array.from(data).length <= 3 ||
                  ctx.reject({
                    code: 'maxLength',
                    rule: 3,
                    actual: globalThis.String(globalThis.Array.from(data).length),
                  }),
              ),
            ).array(),
            ':',
            (data: unknown): boolean =>
              !$.type(['unknown[]', '&', 'unknown[] >= 2']).allows(data) ||
              $.type(['unknown[]', '&', 'unknown[] <= 2']).allows(data),
          ],
          'from?': 'number.integer',
          'to?': 'number.integer',
        },
        ':',
        (data): boolean =>
          !globalThis.Object.hasOwn(data, 'from') ||
          $.type([
            { 'to?': 'number.integer >= 5' },
            '&',
            [
              'object',
              ':',
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ],
          ]).allows(data),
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
  ],
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
