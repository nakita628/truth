import * as v from 'valibot'

export const Shadowed = v.partial(
  v.object({
    merged: v.intersect([
      v.partial(v.object({ b: v.string() })),
      v.partial(v.object({ b: v.any() })),
    ]),
    beside: v.intersect([
      v.partial(v.looseObject({ b: v.string() })),
      v.partial(v.object({ b: v.any() })),
    ]),
  }),
)

export type ShadowedOutput = v.InferOutput<typeof Shadowed>
