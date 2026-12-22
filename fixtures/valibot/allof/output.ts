import * as v from 'valibot'

export const CombinedSchema = v.intersect([
  v.object({ name: v.string() }),
  v.object({ age: v.number() }),
])

export type Combined = v.InferOutput<typeof CombinedSchema>
