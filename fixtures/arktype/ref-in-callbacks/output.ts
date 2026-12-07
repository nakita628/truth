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
                  ctx.mustBe('an array containing at least 1 matching item'),
              ],
              'kind?': 'string',
            },
            ':',
            (data): boolean =>
              (($re0: globalThis.RegExp | undefined) =>
                globalThis.Object.entries(data).every(
                  ([key, value]) =>
                    !($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
                    $.type('Base').allows(value),
                ))(undefined),
          ],
          ':',
          (data): boolean =>
            !globalThis.Object.hasOwn(data, 'a') || $.type('NeedsKind').allows(data),
        ],
        ':',
        (data): boolean =>
          (($re0: globalThis.RegExp | undefined) =>
            globalThis.Object.entries(data).every(
              ([key, value]) =>
                ['a', 'list', 'kind'].includes(key) ||
                ($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
                $.type('Base').allows(value),
            ))(undefined),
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
