import { Schema } from 'effect'

type NodeSchema = { readonly value: number; readonly next?: NodeSchema; readonly list?: Node }

const NodeSchemaSchema: Schema.Schema<NodeSchema> = Schema.Struct({
  value: Schema.Number,
  next: Schema.optionalKey(Schema.suspend(() => NodeSchemaSchema)),
  list: Schema.optionalKey(Schema.suspend(() => NodeSchema)),
})

export type Node = { readonly first: NodeSchema }

export const NodeSchema: Schema.Schema<Node> = Schema.Struct({ first: NodeSchemaSchema })
