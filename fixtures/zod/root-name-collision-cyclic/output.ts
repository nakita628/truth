import * as z from 'zod'

const Node2Schema = z.object({
  value: z.number(),
  get next() {
    return Node2Schema.exactOptional()
  },
  get list() {
    return NodeSchema.exactOptional()
  },
})

export const NodeSchema = z.object({ first: Node2Schema })

export type Node = z.infer<typeof NodeSchema>
