import * as v from 'valibot'

const CountSchema = v.pipe(v.number(), v.integer())

const NameSchema = v.string()

export const FilterSchema = v.pipe(
  v.unknown(),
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
  v.object({ name: v.exactOptional(NameSchema), count: v.exactOptional(CountSchema) }),
)

export type Filter = v.InferOutput<typeof FilterSchema>
