import * as v from 'valibot'

export const RequestSchema = v.object({
  paging: v.optional(
    v.intersect([
      v.looseObject({ page: v.pipe(v.number(), v.integer()) }),
      v.union([
        v.object({ limit: v.pipe(v.number(), v.integer()) }),
        v.object({ cursor: v.string() }),
      ]),
    ]),
    { page: 1, limit: 10 },
  ),
  all: v.optional(
    v.intersect([
      v.looseObject({ page: v.pipe(v.number(), v.integer()) }),
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
    ]),
    { page: 1, limit: 10 },
  ),
  members: v.optional(
    v.intersect([
      v.object({ page: v.pipe(v.number(), v.integer()) }),
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
    ]),
    { page: 1, limit: 10 },
  ),
  short: v.exactOptional(
    v.intersect([
      v.looseObject({ page: v.pipe(v.number(), v.integer()) }),
      v.object({ limit: v.pipe(v.number(), v.integer()) }),
    ]),
  ),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
