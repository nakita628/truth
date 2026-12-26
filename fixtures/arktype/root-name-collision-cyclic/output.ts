import { scope } from 'arktype'

const types = scope({
  NodeSchema: { first: 'Node2Schema' },
  Node2Schema: { value: 'number', 'next?': 'Node2Schema', 'list?': 'NodeSchema' },
}).export()

export const NodeSchema = types.NodeSchema

export type Node = typeof NodeSchema.infer
