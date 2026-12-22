import * as v from 'valibot'

export const UnevaluatedSchema = v.object({
  either: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.rawCheck(({ dataset, addIssue }) => {
        if (!dataset.typed) return
        const o = dataset.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, val] of globalThis.Object.entries(o)) {
          if (!['a', 'd'].includes(k)) {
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
      v.union([v.object({ a: v.string() }), v.object({ d: v.number() })]),
    ),
  ),
  mixed: v.exactOptional(
    v.pipe(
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
      v.union([v.string(), v.object({ a: v.exactOptional(v.string()) })]),
    ),
  ),
  beside: v.exactOptional(
    v.intersect([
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
        v.union([v.object({ a: v.string() }), v.object({ c: v.string() })]),
      ),
    ]),
  ),
})

export type Unevaluated = v.InferOutput<typeof UnevaluatedSchema>
