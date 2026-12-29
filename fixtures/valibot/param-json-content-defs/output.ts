import * as v from 'valibot'

const CountSchema = v.pipe(v.number(), v.integer())

const NameSchema = v.string()

export const FilterSchema = ((s) =>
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
  ))(v.object({ name: v.exactOptional(NameSchema), count: v.exactOptional(CountSchema) }))

export type Filter = v.InferOutput<typeof FilterSchema>
