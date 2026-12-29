import * as v from 'valibot'

export type Node = { label?: string; next?: Node }

export const NodeSchema: v.GenericSchema<unknown, Node> = ((s) =>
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
  ))(
  v.object({ label: v.exactOptional(v.string()), next: v.exactOptional(v.lazy(() => NodeSchema)) }),
)
