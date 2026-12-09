import * as v from 'valibot'

type _Api = { name: string; spec?: { tags?: _Tag[]; root?: _Node } }

type _Node = { children?: _Node[] }

type _Tag = { label?: string }

const Node: v.GenericSchema<unknown, _Node> = v.object({
  children: v.exactOptional(v.array(v.lazy(() => Node))),
})

const Tag: v.GenericSchema<unknown, _Tag> = v.object({ label: v.exactOptional(v.string()) })

export const Api: v.GenericSchema<unknown, _Api> = v.object({
  name: v.string(),
  spec: v.exactOptional(
    v.object({
      tags: v.exactOptional(v.array(v.lazy(() => Tag))),
      root: v.exactOptional(v.lazy(() => Node)),
    }),
  ),
})

export type ApiOutput = v.InferOutput<typeof Api>
