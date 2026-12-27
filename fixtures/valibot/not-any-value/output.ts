import * as v from 'valibot'

export const BatchSchema = v.object({
  empty: v.exactOptional(
    v.array(v.union([v.object({ id: v.pipe(v.number(), v.integer()) }), v.never()])),
  ),
  always: v.exactOptional(
    v.array(v.union([v.object({ id: v.pipe(v.number(), v.integer()) }), v.never()])),
  ),
  gone: v.exactOptional(v.never('gone')),
  both: v.exactOptional(v.never()),
  kept: v.exactOptional(v.any()),
})

export type Batch = v.InferOutput<typeof BatchSchema>
