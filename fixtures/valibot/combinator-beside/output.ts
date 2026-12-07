import * as v from 'valibot'

export const Beside = v.partial(
  v.object({
    closed: v.intersect([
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
              addIssue({ message: 'Unevaluated property: ' + k })
            }
          }
        }),
        v.partial(v.object({ a: v.string() })),
      ),
    ]),
    either: v.union([v.string(), v.number()], 'a string or a number'),
    any: v.union([v.string(), v.boolean()], 'a string or a boolean'),
    both: v.pipe(
      v.unknown(),
      v.rawCheck(({ dataset, addIssue }) => {
        if (!dataset.typed) return
        const result = v.safeParse(v.pipe(v.string(), v.minCodePoints(2)), dataset.value)
        if (!result.success) {
          for (const issue of result.issues) {
            addIssue({ message: 'two characters or more', path: issue.path })
          }
        }
      }),
      v.pipe(v.string(), v.minCodePoints(2)),
    ),
  }),
)

export type BesideOutput = v.InferOutput<typeof Beside>
