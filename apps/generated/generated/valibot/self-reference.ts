import * as v from 'valibot'

type Node = { name: string; children?: Node[] }

const NodeSchema: v.GenericSchema<unknown, Node> = v.strictObject({
  name: v.string(),
  children: v.exactOptional(v.array(v.lazy(() => NodeSchema))),
})

export const Schema = NodeSchema
