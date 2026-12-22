import * as v from 'valibot'

export const PayloadSchema = v.pipe(
  v.unknown(),
  v.metadata({
    title: 'Payload',
    type: 'object',
    properties: { id: { type: 'integer' }, tags: { type: 'array', items: { type: 'string' } } },
    required: ['id'],
  }),
  v.transform((input) => {
    if (typeof input !== 'string') return input
    try {
      return globalThis.JSON.parse(input)
    } catch {
      return input
    }
  }),
  v.object({ id: v.pipe(v.number(), v.integer()), tags: v.exactOptional(v.array(v.string())) }),
)

export type Payload = v.InferOutput<typeof PayloadSchema>
