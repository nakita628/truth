import * as v from 'valibot'

export const Unevaluated = v.partial(
  v.object({
    either: v.pipe(
      v.unknown(),
      v.rawCheck(({ dataset, addIssue }) => {
        if (!dataset.typed) return
        const o = dataset.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, val] of globalThis.Object.entries(o)) {
          if (!['a', 'd'].includes(k)) {
            addIssue({
              message: 'Unevaluated property: ' + k,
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
      v.union([v.object({ a: v.string() }), v.object({ d: v.number() })]),
    ),
    mixed: v.pipe(
      v.unknown(),
      v.rawCheck(({ dataset, addIssue }) => {
        if (!dataset.typed) return
        const o = dataset.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, val] of globalThis.Object.entries(o)) {
          if (!['a'].includes(k)) {
            addIssue({
              message: 'Unevaluated property: ' + k,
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
      v.union([v.string(), v.partial(v.object({ a: v.string() }))]),
    ),
    beside: v.intersect([
      v.union([
        v.string(),
        v.number(),
        v.boolean(),
        v.null(),
        v.array(v.any()),
        v.bigint(),
        v.looseObject({ b: v.string() }),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['b', 'a', 'c'].includes(k)) {
              addIssue({
                message: 'Unevaluated property: ' + k,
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
        v.union([v.object({ a: v.string() }), v.object({ c: v.string() })]),
      ),
    ]),
  }),
)

export type UnevaluatedOutput = v.InferOutput<typeof Unevaluated>
