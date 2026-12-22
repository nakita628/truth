import * as z from 'zod'

const LeafSchema = z.object({ kind: z.literal('leaf'), value: z.number().exactOptional() })

const BranchSchema = z.object({
  kind: z.literal('branch'),
  get children() {
    return z.array(NodeSchema)
  },
})

export const NodeSchema = z.xor([BranchSchema, LeafSchema])

export type Node = z.infer<typeof NodeSchema>
