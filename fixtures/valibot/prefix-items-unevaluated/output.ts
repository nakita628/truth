import * as v from 'valibot'

export const RowSchema = v.union([
  v.tupleWithRest([v.string(), v.boolean()], v.pipe(v.number(), v.integer())),
  v.strictTuple([v.string()]),
  v.strictTuple([]),
])

export type Row = v.InferOutput<typeof RowSchema>
