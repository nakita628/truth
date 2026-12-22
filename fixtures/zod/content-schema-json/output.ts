import * as z from 'zod'

export const StyleBagSchema = z.object({ style: z.string().exactOptional() })

export type StyleBag = z.infer<typeof StyleBagSchema>
