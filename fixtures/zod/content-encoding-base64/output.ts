import * as z from 'zod'

export const ImageBagSchema = z.object({ image: z.string().exactOptional() })

export type ImageBag = z.infer<typeof ImageBagSchema>
