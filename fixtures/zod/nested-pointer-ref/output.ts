import * as z from 'zod'

const NodeSchema = z.object({
  get children() {
    return z.array(NodeSchema).exactOptional()
  },
})

const TagSchema = z.object({ label: z.string().exactOptional() })

export const ApiSchema = z.object({
  name: z.string(),
  spec: z
    .object({ tags: z.array(TagSchema).exactOptional(), root: NodeSchema.exactOptional() })
    .exactOptional(),
})

export type Api = z.infer<typeof ApiSchema>
