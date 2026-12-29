import * as v from 'valibot'

export const IdsSchema = ((s) =>
  v.pipe(
    v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,
    v.metadata({ title: 'Ids', type: 'array', items: { type: 'integer' } }),
    v.transform((input) => ((input as unknown) === '' ? undefined : input)),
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
  ))(v.array(v.pipe(v.number(), v.integer())))

export type Ids = v.InferOutput<typeof IdsSchema>
