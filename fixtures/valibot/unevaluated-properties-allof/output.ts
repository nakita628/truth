import * as v from 'valibot'

type _Bucket = _Base & { doc_count: number }

type _Base = { meta?: string }

const Base: v.GenericSchema<unknown, _Base> = v.object({ meta: v.exactOptional(v.string()) })

export const Bucket: v.GenericSchema<unknown, _Bucket> = v.pipe(
  v.unknown(),
  v.rawCheck(({ dataset, addIssue }) => {
    if (!dataset.typed) return
    const o = dataset.value
    if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
    for (const [k, val] of globalThis.Object.entries(o)) {
      if (!['meta', 'doc_count'].includes(k)) {
        const result = v.safeParse(
          v.lazy(() => Base),
          val,
        )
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
    }
  }),
  v.intersect([v.lazy(() => Base), v.object({ doc_count: v.pipe(v.number(), v.integer()) })]),
)

export type BucketOutput = v.InferOutput<typeof Bucket>
