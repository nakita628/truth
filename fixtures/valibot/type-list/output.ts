import * as v from 'valibot'

const NodeSchema = v.union([
  v.object({ id: v.pipe(v.number(), v.integer()) }),
  v.array(v.pipe(v.number(), v.integer())),
])

export const SearchSchema = v.object({
  tags: v.exactOptional(v.union([v.array(v.string()), v.pipe(v.string(), v.minCodePoints(2))])),
  owner: v.exactOptional(v.union([v.object({ name: v.string() }), v.string(), v.null()])),
  limit: v.exactOptional(v.union([v.string(), v.pipe(v.number(), v.integer(), v.minValue(1))])),
  node: v.exactOptional(NodeSchema),
})

export type Search = v.InferOutput<typeof SearchSchema>
