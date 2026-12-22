import * as v from 'valibot'

export const ClosedSchema = v.object({
  box: v.exactOptional(
    v.intersect([
      v.intersect([
        v.union([
          v.string(),
          v.number(),
          v.boolean(),
          v.null(),
          v.array(v.any()),
          v.bigint(),
          v.looseObject({ a: v.exactOptional(v.any()), b: v.exactOptional(v.any()) }),
        ]),
        v.intersect([
          v.object({ a: v.exactOptional(v.string()) }),
          v.object({ b: v.exactOptional(v.string()) }),
        ]),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['a', 'b'].includes(k)) {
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
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
  either: v.exactOptional(
    v.intersect([
      v.intersect([
        v.union([
          v.string(),
          v.number(),
          v.boolean(),
          v.null(),
          v.array(v.any()),
          v.bigint(),
          v.looseObject({ a: v.exactOptional(v.any()) }),
        ]),
        v.union([v.string(), v.object({ a: v.exactOptional(v.number()) })]),
      ]),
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
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
  filled: v.optional(
    v.intersect([
      v.object({}),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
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
        }),
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
    {},
  ),
})

export type Closed = v.InferOutput<typeof ClosedSchema>
