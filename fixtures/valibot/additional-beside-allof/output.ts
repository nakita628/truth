import * as v from 'valibot'

export const Closed = v.object({
  box: v.optional(
    v.intersect([
      v.intersect([
        v.union([
          v.string(),
          v.number(),
          v.boolean(),
          v.null(),
          v.array(v.any()),
          v.bigint(),
          v.partial(v.looseObject({ a: v.any(), b: v.any() })),
        ]),
        v.intersect([
          v.partial(v.object({ a: v.string() })),
          v.partial(v.object({ b: v.string() })),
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
  either: v.optional(
    v.intersect([
      v.intersect([
        v.union([
          v.string(),
          v.number(),
          v.boolean(),
          v.null(),
          v.array(v.any()),
          v.bigint(),
          v.partial(v.looseObject({ a: v.any() })),
        ]),
        v.union([v.string(), v.partial(v.object({ a: v.number() }))]),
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

export type ClosedOutput = v.InferOutput<typeof Closed>
