import * as v from 'valibot'

export const Filters = v.optional(
  v.object({
    active: v.exactOptional(v.boolean()),
    fetch_connection_secrets: v.exactOptional(v.boolean()),
  }),
  { fetch_connection_secrets: false },
)

export type FiltersOutput = v.InferOutput<typeof Filters>
