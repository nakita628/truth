import * as v from 'valibot'

export const InnerDefault = v.object({
  p: v.exactOptional(
    v.intersect([
      v.object({ b: v.exactOptional(v.string()) }),
      v.object({ c: v.optional(v.string(), 'd') }),
    ]),
  ),
})

export type InnerDefaultOutput = v.InferOutput<typeof InnerDefault>
