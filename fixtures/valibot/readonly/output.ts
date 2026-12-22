import * as v from 'valibot'

export const ConfigSchema = v.pipe(
  v.object({
    name: v.string(),
    tags: v.pipe(v.array(v.string()), v.readonly()),
    count: v.exactOptional(v.pipe(v.number(), v.integer())),
  }),
  v.readonly(),
)

export type Config = v.InferOutput<typeof ConfigSchema>
