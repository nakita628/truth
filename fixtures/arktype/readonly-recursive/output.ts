import { scope } from 'arktype'

const $ = scope({
  LabelSchema: [
    () =>
      $.type([
        { 'text?': 'string' },
        '&',
        [
          'object',
          ':',
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ],
      ]).readonly(),
    '|',
    'never',
  ],
  NodeSchema: [
    { name: 'string', 'children?': 'NodeSchema[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  TreeSchema: () =>
    $.type([
      { 'root?': 'NodeSchema', 'label?': 'LabelSchema' },
      '&',
      [
        'object',
        ':',
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ],
    ]).readonly(),
})

const types = $.export()

export const TreeSchema = types.TreeSchema

export type Tree = typeof TreeSchema.infer
