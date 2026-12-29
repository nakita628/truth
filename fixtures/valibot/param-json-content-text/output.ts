import * as v from 'valibot'

export const QuerySchema = ((s) =>
  v.pipe(
    v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,
    v.metadata({ title: 'Query', type: 'string' }),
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
  ))(v.string())

export type Query = v.InferOutput<typeof QuerySchema>
