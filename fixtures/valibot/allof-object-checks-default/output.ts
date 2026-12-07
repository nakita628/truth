import * as v from 'valibot'

export const Defaulted = v.intersect([
  v.pipe(
    v.partial(v.looseObject({ b: v.any() })),
    v.check((input) => globalThis.Object.keys(input).length <= 1),
  ),
  v.object({ c: v.optional(v.string(), 'd') }),
])

export type DefaultedOutput = v.InferOutput<typeof Defaulted>
