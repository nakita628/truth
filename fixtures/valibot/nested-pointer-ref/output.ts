import * as v from 'valibot'

type Node = { children?: Node[] }

const NodeSchema: v.GenericSchema<unknown, Node> = v.object({
  children: v.exactOptional(v.array(v.lazy(() => NodeSchema))),
})

const TagSchema = v.object({ label: v.exactOptional(v.string()) })

export const ApiSchema = v.object({
  name: v.string(),
  spec: v.exactOptional(
    v.object({ tags: v.exactOptional(v.array(TagSchema)), root: v.exactOptional(NodeSchema) }),
  ),
})

export type Api = v.InferOutput<typeof ApiSchema>
