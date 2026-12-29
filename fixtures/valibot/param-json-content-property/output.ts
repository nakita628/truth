import * as v from 'valibot'

export const SearchSchema = v.object({
  filter: v.exactOptional(
    ((s) =>
      v.pipe(
        v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,
        v.metadata({ type: 'object', properties: { q: { type: 'string' } } }),
        v.rawTransform(({ dataset, addIssue, NEVER }) => {
          const input = dataset.value
          if (typeof input !== 'string') return input
          try {
            return globalThis.JSON.parse(input)
          } catch {
            addIssue({ message: 'Invalid JSON' })
            return NEVER
          }
        }),
        s,
      ))(v.object({ q: v.exactOptional(v.string()) })),
  ),
  page: v.exactOptional(
    v.pipe(
      v.string(),
      v.regex(/^-?(?:0|[1-9]\d*)$/),
      v.metadata({ type: 'integer' }),
      v.transform((input) => globalThis.Number(input)),
      v.number(),
      v.safeInteger(),
    ),
  ),
})

export type Search = v.InferOutput<typeof SearchSchema>
