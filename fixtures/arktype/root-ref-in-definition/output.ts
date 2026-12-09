import { scope } from 'arktype'

const types = scope({
  Node: 'Branch | Leaf',
  Leaf: { kind: "'leaf'", 'value?': 'number' },
  Branch: { kind: "'branch'", children: 'Node[]' },
}).export()

export const Node = types.Node

export type Node = typeof Node.infer
