import * as v from 'valibot'

export const Row = v.union([
  v.tupleWithRest([v.string(), v.boolean()], v.pipe(v.number(), v.integer())),
  v.strictTuple([v.string()]),
  v.strictTuple([]),
])

export type RowOutput = v.InferOutput<typeof Row>
