import * as z from 'zod'

export const CombinedSchema = z.intersection(
  z.object({ name: z.string() }),
  z.object({ age: z.number() }),
)

export type Combined = z.infer<typeof CombinedSchema>
