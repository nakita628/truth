import { scope, type } from 'arktype'

const types = scope({
  NodeSchema: [{ id: 'number.integer' }, '|', 'number.integer[]'],
  SearchSchema: [
    {
      'tags?': [
        'string[]',
        '|',
        type('string').narrow(
          (data, ctx) =>
            globalThis.Array.from(data).length >= 2 ||
            ctx.reject({
              code: 'minLength',
              rule: 2,
              actual: globalThis.String(globalThis.Array.from(data).length),
            }),
        ),
      ],
      'owner?': [
        [
          [
            { name: 'string' },
            '&',
            [
              'object',
              ':',
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ],
          ],
          '|',
          'string',
        ],
        '|',
        'null',
      ],
      'limit?': 'string | number.integer >= 1',
      'node?': 'NodeSchema',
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

export const SearchSchema = types.SearchSchema

export type Search = typeof SearchSchema.infer
