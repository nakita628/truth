import { scope } from 'arktype'

const $ = scope({
  Base: { meta: 'string' },
  NeedsKind: { kind: 'string' },
  Doc: [
    [
      [
        [
          [
            {
              'a?': 'string',
              'list?': [
                [
                  [
                    {},
                    '&',
                    [
                      'object',
                      ':',
                      (data, ctx) =>
                        (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                        ctx.mustBe('an object'),
                    ],
                  ],
                  '[]',
                ],
                ':',
                (data: unknown[], ctx): boolean =>
                  data.filter((item) => $.type('Base').allows(item)).length >= 1 ||
                  ctx.mustBe('must contain at least 1 matching items'),
              ],
              'kind?': 'string',
            },
            ':',
            (data): boolean =>
              ((re0) =>
                Object.entries(data).every(
                  ([key, value]) => !re0.test(key) || $.type('Base').allows(value),
                ))(new RegExp('^p-')),
          ],
          ':',
          (data): boolean => !Object.hasOwn(data, 'a') || $.type('NeedsKind').allows(data),
        ],
        ':',
        (data): boolean =>
          ((re0) =>
            Object.entries(data).every(
              ([key, value]) =>
                ['a', 'list', 'kind'].includes(key) ||
                re0.test(key) ||
                $.type('Base').allows(value),
            ))(new RegExp('^p-')),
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
    '@',
    'bad doc',
  ],
})

const types = $.export()

export const Doc = types.Doc

export type Doc = typeof Doc.infer
