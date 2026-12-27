import * as z from 'zod'

const NodeSchema = z.union([z.object({ id: z.int() }), z.array(z.int())])

export const SearchSchema = z.object({
  tags: z.union([z.array(z.string()), z.string().min(2)]).exactOptional(),
  owner: z.union([z.object({ name: z.string() }), z.string(), z.null()]).exactOptional(),
  limit: z.union([z.string(), z.int().min(1)]).exactOptional(),
  node: NodeSchema.exactOptional(),
})

export type Search = z.infer<typeof SearchSchema>
