import * as v from 'valibot'

export const BesideSchema = v.object({
  closed: v.exactOptional(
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
        v.object({ a: v.exactOptional(v.string()) }),
      ),
    ]),
  ),
  either: v.exactOptional(v.union([v.string(), v.number()], 'a string or a number')),
  any: v.exactOptional(v.union([v.string(), v.boolean()], 'a string or a boolean')),
})

export type Beside = v.InferOutput<typeof BesideSchema>
