import * as z from 'zod'

const NodeSchemaSchema = z.object({
  value: z.number(),
  get next() {
    return NodeSchemaSchema.exactOptional()
  },
  get list() {
    return NodeSchema.exactOptional()
  },
})

export const NodeSchema = z.object({ first: NodeSchemaSchema })

export type Node = z.infer<typeof NodeSchema>
