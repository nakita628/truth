import * as v from 'valibot'

export const Checked = v.partial(
  v.object({
    sized: v.intersect([
      v.pipe(
        v.partial(v.looseObject({ b: v.string() })),
        v.check((input) => globalThis.Object.keys(input).length >= 2, 'two keys'),
      ),
      v.partial(v.object({ c: v.any() })),
    ]),
    dependent: v.intersect([
      v.pipe(
        v.partial(v.looseObject({ b: v.string(), c: v.string() })),
        v.check(
          (input) => !globalThis.Object.hasOwn(input, 'b') || globalThis.Object.hasOwn(input, 'c'),
        ),
      ),
      v.partial(v.object({ d: v.any() })),
    ]),
  }),
)

export type CheckedOutput = v.InferOutput<typeof Checked>
