import * as v from 'valibot'

export const RecordSchema = v.pipe(
  v.unknown(),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return
    const o = dataset.value
    if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
    for (const [k, val] of globalThis.Object.entries(o)) {
      if (!['a'].includes(k)) {
        addIssue({
          label: 'key',
          input: k,
          expected: 'never',
          received: globalThis.JSON.stringify(k),
          path: [
            {
              type: 'object' as const,
              origin: 'value' as const,
              input: o as Record<string, unknown>,
              key: k,
              value: val,
            },
          ],
        })
      }
    }
  }),
  v.object({ a: v.exactOptional(v.string()) }),
)

export type RecordType = v.InferOutput<typeof RecordSchema>
