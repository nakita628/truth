import { scope } from 'arktype'

const $ = scope({
  BaseSchema: { meta: 'string' },
  NeedsKindSchema: { kind: 'string' },
  DocSchema: [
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
                (data: unknown[]): boolean =>
                  data.filter((item) => $.type('BaseSchema').allows(item)).length >= 1,
              ],
              'kind?': 'string',
            },
            ':',
            (data): boolean =>
              (($re0: globalThis.RegExp | undefined) =>
                globalThis.Object.entries(data).every(
                  ([key, value]) =>
                    !($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
                    $.type('BaseSchema').allows(value),
                ))(undefined),
          ],
          ':',
          (data): boolean =>
            !globalThis.Object.hasOwn(data, 'a') || $.type('NeedsKindSchema').allows(data),
        ],
        ':',
        (data): boolean =>
          (($re0: globalThis.RegExp | undefined) =>
            globalThis.Object.entries(data).every(
              ([key, value]) =>
                ['a', 'list', 'kind'].includes(key) ||
                ($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
                $.type('BaseSchema').allows(value),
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

export const DocSchema = types.DocSchema

export type Doc = typeof DocSchema.infer
