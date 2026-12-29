import * as v from 'valibot'

type Filter = { x?: string; back?: Search }

const FilterSchema: v.GenericSchema<unknown, Filter> = v.object({
  x: v.exactOptional(v.string()),
  back: v.exactOptional(v.lazy(() => SearchSchema)),
})

export type Search = { filter?: Filter; q?: string }

export const SearchSchema: v.GenericSchema<unknown, Search> = v.object({
  filter: v.exactOptional(
    ((s) =>
      v.pipe(
        v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,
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
      ))(FilterSchema),
  ),
  q: v.exactOptional(v.string()),
})
