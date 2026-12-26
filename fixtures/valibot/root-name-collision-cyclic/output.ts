import * as v from 'valibot'

type NodeSchema = { value: number; next?: NodeSchema; list?: Node }

const NodeSchemaSchema: v.GenericSchema<unknown, NodeSchema> = v.object({
  value: v.number(),
  next: v.exactOptional(v.lazy(() => NodeSchemaSchema)),
  list: v.exactOptional(v.lazy(() => NodeSchema)),
})

export type Node = { first: NodeSchema }

export const NodeSchema: v.GenericSchema<unknown, Node> = v.object({ first: NodeSchemaSchema })
