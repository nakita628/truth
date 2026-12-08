import { scope } from 'arktype'

const $ = scope({
  Label: () =>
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
  Node: [
    { name: 'string', 'children?': 'Node[]' },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
  Tree: () =>
    $.type([
      { 'root?': 'Node', 'label?': 'Label' },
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

export const Tree = types.Tree

export type Tree = typeof Tree.infer
