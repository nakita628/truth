import * as z from 'zod'

export const ChoiceSchema = z.object({
  pick: z.strictObject({ id: z.literal(1) }).exactOptional(),
  code: z.literal('abc').exactOptional(),
  level: z.union([z.literal(1), z.literal(5)]).exactOptional(),
  none: z.never().exactOptional(),
  plain: z.union([z.strictObject({}), z.strictObject({ id: z.literal(1) })]).exactOptional(),
})

export type Choice = z.infer<typeof ChoiceSchema>
