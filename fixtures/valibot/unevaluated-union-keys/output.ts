import * as v from 'valibot'

export const UnionKeysSchema = v.object({
  mixed: v.exactOptional(
    v.intersect([
      v.union([
        v.string(),
        v.number(),
        v.boolean(),
        v.null(),
        v.array(v.any()),
        v.bigint(),
        v.looseObject({ b: v.number() }),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['b', 'a'].includes(k)) {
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
    ]),
  ),
  patterned: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.rawCheck(({ dataset, addIssue }) => {
        if (!dataset.typed) return
        const o = dataset.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        let $re0: globalThis.RegExp | undefined
        for (const [k, val] of globalThis.Object.entries(o)) {
          if (($re0 ??= new globalThis.RegExp('^x')).test(k)) {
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
          if (!(['a', 'd'].includes(k) || ($re0 ??= new globalThis.RegExp('^x')).test(k))) {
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
})

export type UnionKeys = v.InferOutput<typeof UnionKeysSchema>
