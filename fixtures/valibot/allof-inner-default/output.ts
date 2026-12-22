import * as v from 'valibot'

export const InnerDefaultSchema = v.object({
  p: v.exactOptional(
    v.intersect([
      v.object({ b: v.exactOptional(v.string()) }),
      v.object({ c: v.optional(v.string(), 'd') }),
    ]),
  ),
})

export type InnerDefault = v.InferOutput<typeof InnerDefaultSchema>
