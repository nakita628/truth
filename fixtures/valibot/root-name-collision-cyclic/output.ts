import * as v from 'valibot'

type Node2 = { value: number; next?: Node2; list?: Node }

const Node2Schema: v.GenericSchema<unknown, Node2> = v.object({
  value: v.number(),
  next: v.exactOptional(v.lazy(() => Node2Schema)),
  list: v.exactOptional(v.lazy(() => NodeSchema)),
})

export type Node = { first: Node2 }

export const NodeSchema: v.GenericSchema<unknown, Node> = v.object({ first: Node2Schema })
