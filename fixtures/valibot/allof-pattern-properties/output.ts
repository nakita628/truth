import * as v from 'valibot'

export const ExtendedSchema = v.pipe(
  v.unknown(),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return
    const o = dataset.value
    if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
    let $re0: globalThis.RegExp | undefined
    for (const [k, val] of globalThis.Object.entries(o)) {
      if (($re0 ??= new globalThis.RegExp('^x-')).test(k)) {
        const result = v.safeParse(v.string(), val)
        if (!result.success) {
          for (const issue of result.issues) {
            addIssue({
              message: issue.message,
              path: [
                {
                  type: 'object' as const,
                  origin: 'value' as const,
                  input: o as Record<string, unknown>,
                  key: k,
                  value: val,
                },
                ...(issue.path ?? []),
              ],
            })
          }
        }
      }
      if (!(['a'].includes(k) || ($re0 ??= new globalThis.RegExp('^x-')).test(k))) {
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

export type Extended = v.InferOutput<typeof ExtendedSchema>
