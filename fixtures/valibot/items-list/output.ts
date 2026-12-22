import * as v from 'valibot'

export const ListsSchema = v.object({
  pair: v.exactOptional(
    v.union([
      v.tupleWithRest([v.string(), v.pipe(v.number(), v.integer())], v.boolean()),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  open: v.exactOptional(
    v.union([
      v.looseTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  closed: v.exactOptional(
    v.union([
      v.strictTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  rest: v.exactOptional(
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

export type Lists = v.InferOutput<typeof ListsSchema>
