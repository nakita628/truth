import * as z from 'zod'

export const InnerDefaultSchema = z.object({
  p: z
    .intersection(
      z.object({ b: z.string().exactOptional() }),
      z.object({ c: z.string().default('d').exactOptional() }),
    )
    .exactOptional(),
})

export type InnerDefault = z.infer<typeof InnerDefaultSchema>
