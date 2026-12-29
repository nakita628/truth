import * as v from 'valibot'

export const StepsSchema = v.object({
  even: v.exactOptional(v.union([v.literal(2), v.literal(4)])),
  tenths: v.exactOptional(v.literal(0.3)),
  none: v.exactOptional(v.never()),
})

export type Steps = v.InferOutput<typeof StepsSchema>
