import * as z from 'zod'

export const ShadowedSchema = z.object({
  merged: z
    .intersection(
      z.object({ b: z.string().exactOptional() }),
      z.object({ b: z.any().exactOptional() }),
    )
    .exactOptional(),
  beside: z
    .intersection(
      z.looseObject({ b: z.string().exactOptional() }),
      z.object({ b: z.any().exactOptional() }),
    )
    .exactOptional(),
})

export type Shadowed = z.infer<typeof ShadowedSchema>
