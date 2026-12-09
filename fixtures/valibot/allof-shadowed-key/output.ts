import * as v from 'valibot'

export const Shadowed = v.object({
  merged: v.exactOptional(
    v.intersect([
      v.object({ b: v.exactOptional(v.string()) }),
      v.object({ b: v.exactOptional(v.any()) }),
    ]),
  ),
  beside: v.exactOptional(
    v.intersect([
      v.looseObject({ b: v.exactOptional(v.string()) }),
      v.object({ b: v.exactOptional(v.any()) }),
    ]),
  ),
})

export type ShadowedOutput = v.InferOutput<typeof Shadowed>
