import * as v from 'valibot'

export const FiltersSchema = v.optional(
  v.object({
    active: v.exactOptional(v.boolean()),
    fetch_connection_secrets: v.exactOptional(v.boolean()),
  }),
  { fetch_connection_secrets: false },
)

export type Filters = v.InferOutput<typeof FiltersSchema>
