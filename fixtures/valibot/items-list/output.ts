import * as v from 'valibot'

export const Lists = v.object({
  pair: v.optional(
    v.union([
      v.tupleWithRest([v.string(), v.pipe(v.number(), v.integer())], v.boolean()),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  open: v.optional(
    v.union([
      v.looseTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  closed: v.optional(
    v.union([
      v.strictTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  rest: v.optional(
    v.union([v.tupleWithRest([v.string()], v.pipe(v.number(), v.integer())), v.strictTuple([])]),
  ),
  filled: v.optional(
    v.union([
      v.looseTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
    ['a', 1],
  ),
})

export type ListsOutput = v.InferOutput<typeof Lists>
