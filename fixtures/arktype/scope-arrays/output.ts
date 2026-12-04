import { scope } from 'arktype'

const $ = scope({
  Leaf: { id: 'string' },
  Leaves: 'Leaf[]',
  Node: {
    'empty?': [],
    'conditional?': 'unknown[]',
    'nonemptyClosed?': [
      [],
      ':',
      (data: unknown[], ctx) => data.length >= 1 || ctx.mustBe('must contain at least 1 items'),
    ],
    'leavesOnly?': ['...', 'Leaf[]'],
    'markedOrString?': [
      ['...', ['1 | string', '[]']],
      ':',
      (data: unknown[], ctx): boolean =>
        data.some((item) => $.type('1').allows(item)) ||
        ctx.mustBe('must contain at least one matching item'),
    ],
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
        ctx.mustBe('must contain at least one matching item'),
    ],
    'refList?': 'Leaf[]',
  },
})

const types = $.export()

export const Node = types.Node

export type Node = typeof Node.infer
