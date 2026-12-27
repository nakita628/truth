import { scope, type } from 'arktype'

const types = scope({
  ItemSchema: 'string',
  MessagesSchema: [
    {
      'list?': [
        [
          [
            ['ItemSchema[]', ':', (data: unknown[], ctx) => data.length <= 1 || ctx.mustBe('few')],
            '@',
            'a list',
          ],
          '|',
          'null',
        ],
        '@',
        { problem: (ctx) => 'must be a list' + (ctx.actual ? ' (was ' + ctx.actual + ')' : '') },
      ],
      'shape?': [
        [
          [
            [
              { 'a?': 'string' },
              '&',
              [
                'object',
                ':',
                (data, ctx) =>
                  (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                  ctx.mustBe('a shape'),
              ],
            ],
            '@',
            'a shape',
          ],
          '|',
          'null',
        ],
        '@',
        { problem: (ctx) => 'must be a shape' + (ctx.actual ? ' (was ' + ctx.actual + ')' : '') },
      ],
      'text?': type(type('string').describe('text'))
        .or('null')
        .configure({
          problem: (ctx) => 'must be text' + (ctx.actual ? ' (was ' + ctx.actual + ')' : ''),
        }),
      'pair?': [
        [[['string', '?']], '@', 'a pair'],
        '@',
        {
          problem: (ctx) =>
            'must be ' +
            (ctx.code === 'maxLength' || ctx.code === 'exactLength' ? 'no extras' : ctx.expected) +
            (ctx.actual ? ' (was ' + ctx.actual + ')' : ''),
        },
      ],
      'plainPair?': [
        [['string', '?']],
        '@',
        {
          problem: (ctx) =>
            'must be ' +
            (ctx.code === 'maxLength' || ctx.code === 'exactLength' ? 'no extras' : ctx.expected) +
            (ctx.actual ? ' (was ' + ctx.actual + ')' : ''),
        },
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

export const MessagesSchema = types.MessagesSchema

export type Messages = typeof MessagesSchema.infer
