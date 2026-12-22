import * as v from 'valibot'

const LeafSchema = v.object({ kind: v.literal('leaf'), value: v.exactOptional(v.number()) })

type Branch = { kind: 'branch'; children: Node[] }

const BranchSchema: v.GenericSchema<unknown, Branch> = v.object({
  kind: v.literal('branch'),
  children: v.array(v.lazy(() => NodeSchema)),
})

export type Node = Branch | v.InferOutput<typeof LeafSchema>

export const NodeSchema: v.GenericSchema<unknown, Node> = v.union([BranchSchema, LeafSchema])
