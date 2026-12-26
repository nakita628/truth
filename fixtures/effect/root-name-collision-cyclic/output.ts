import { Schema } from 'effect'

type Node2 = { readonly value: number; readonly next?: Node2; readonly list?: Node }

const Node2Schema: Schema.Schema<Node2> = Schema.Struct({
  value: Schema.Number,
  next: Schema.optionalKey(Schema.suspend(() => Node2Schema)),
  list: Schema.optionalKey(Schema.suspend(() => NodeSchema)),
})

export type Node = { readonly first: Node2 }

export const NodeSchema: Schema.Schema<Node> = Schema.Struct({ first: Node2Schema })
