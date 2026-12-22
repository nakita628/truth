import * as z from 'zod'

const CountSchema = z.int().min(1)

const ListSchema = z.array(z.int()).max(3)

export const BatchSchema = z.object({
  ids: z
    .intersection(ListSchema, z.array(CountSchema))
    .default([1])
    .meta({ description: 'The ids to read' })
    .exactOptional(),
})

export type Batch = z.infer<typeof BatchSchema>
