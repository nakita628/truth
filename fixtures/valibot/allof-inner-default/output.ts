import * as v from 'valibot'

export const InnerDefault = v.partial(
  v.object({
    p: v.intersect([
      v.partial(v.object({ b: v.string() })),
      v.object({ c: v.optional(v.string(), 'd') }),
    ]),
  }),
)

export type InnerDefaultOutput = v.InferOutput<typeof InnerDefault>
