import * as v from 'valibot'

export const QuerySchema = v.pipe(
  v.unknown(),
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
  v.string(),
)

export type Query = v.InferOutput<typeof QuerySchema>
