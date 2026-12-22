import { scope } from 'arktype'

const $ = scope({
  LeafSchema: { id: 'string' },
  LeavesSchema: 'LeafSchema[]',
  NodeSchema: [
    {
      'ids?': 'LeafSchema[]',
      'children?': 'NodeSchema[]',
      'pair?': [['LeafSchema', '?'], '...', 'unknown[]'],
      'path?': [['LeafSchema', '?'], '...', 'NodeSchema[]'],
      'closed?': [['LeafSchema', '?']],
      'rest?': [[['LeafSchema', '?'], '...', 'NodeSchema[]'], '&', 'unknown[] >= 2'],
      'marked?': [
        [['LeafSchema', '?'], '...', '1[]'],
        ':',
        (data: unknown[]): boolean => data.some((item) => $.type('1').allows(item)),
      ],
      'refList?': 'LeavesSchema & LeafSchema[]',
      'empty?': [],
      'leaves?': 'LeafSchema[]',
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

export const NodeSchema = types.NodeSchema

export type Node = typeof NodeSchema.infer
