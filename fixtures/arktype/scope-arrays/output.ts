import { scope } from 'arktype'

const $ = scope({
  Leaf: { id: 'string' },
  Leaves: 'Leaf[]',
  Node: [
    {
      'ids?': 'Leaf[]',
      'children?': 'Node[]',
      'pair?': [['Leaf', '?'], '...', 'unknown[]'],
      'path?': [['Leaf', '?'], '...', 'Node[]'],
      'closed?': [['Leaf', '?']],
      'rest?': [[['Leaf', '?'], '...', 'Node[]'], '&', 'unknown[] >= 2'],
      'marked?': [
        [['Leaf', '?'], '...', '1[]'],
        ':',
        (data: unknown[], ctx): boolean =>
          data.some((item) => $.type('1').allows(item)) ||
          ctx.mustBe('an array containing a matching item'),
      ],
      'refList?': 'Leaves & Leaf[]',
      'empty?': [],
      'leaves?': 'Leaf[]',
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

export const Node = types.Node

export type Node = typeof Node.infer
