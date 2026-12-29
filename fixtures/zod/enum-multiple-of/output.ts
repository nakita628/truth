import * as z from 'zod'

export const StepsSchema = z.object({
  even: z.union([z.literal(2), z.literal(4)]).exactOptional(),
  tenths: z.literal(0.3).exactOptional(),
  none: z.never().exactOptional(),
})

export type Steps = z.infer<typeof StepsSchema>
