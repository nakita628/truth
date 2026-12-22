import { scope } from 'arktype'

const types = scope({
  NodeSchema: 'BranchSchema | LeafSchema',
  LeafSchema: { kind: "'leaf'", 'value?': 'number' },
  BranchSchema: { kind: "'branch'", children: 'NodeSchema[]' },
}).export()

export const NodeSchema = types.NodeSchema

export type Node = typeof NodeSchema.infer
