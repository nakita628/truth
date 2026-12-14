import { scope, type } from 'arktype'

const types = scope({
  Tag: type('string').narrow(
    (data, ctx) => globalThis.Array.from(data).length >= 1 || ctx.mustBe('at least 1 character'),
  ),
  Tags: [
    [
      ['unknown', '=>', (data) => (data === 'null' ? null : data)],
      '|>',
      [
        'unknown',
        '=>',
        (data) => {
          if (typeof data !== 'string') return data
          const text = data
          return text === '' ? [] : text.split(',')
        },
      ],
    ],
    '|>',
    [
      ['unknown', '=>', (data) => (data === 'null' ? null : data)],
      '|>',
      [
        [
          'unknown',
          '=>',
          (data) =>
            data === undefined || data === null || globalThis.Array.isArray(data) ? data : [data],
        ],
        '|>',
        'Tag[] | null',
      ],
    ],
  ],
}).export()

export const Tags = types.Tags

export type Tags = typeof Tags.infer
