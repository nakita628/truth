import * as v from 'valibot'

export const PayloadSchema = ((s) =>
  v.pipe(
    v.unknown() as v.GenericSchema<v.InferInput<typeof s>>,
    v.metadata({
      title: 'Payload',
      type: 'object',
      properties: { id: { type: 'integer' }, tags: { type: 'array', items: { type: 'string' } } },
      required: ['id'],
    }),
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
  ))(v.object({ id: v.pipe(v.number(), v.integer()), tags: v.exactOptional(v.array(v.string())) }))

export type Payload = v.InferOutput<typeof PayloadSchema>
