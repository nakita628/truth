import { scope } from 'arktype'

const types = scope({
  NodeSchema: { first: 'NodeSchemaSchema' },
  NodeSchemaSchema: { value: 'number', 'next?': 'NodeSchemaSchema', 'list?': 'NodeSchema' },
}).export()

export const NodeSchema = types.NodeSchema

export type Node = typeof NodeSchema.infer
