import * as z from 'zod'

export const NodeSchema = z.preprocess(
  (val, ctx) => {
    if (typeof val !== 'string') return val
    try {
      return globalThis.JSON.parse(val)
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
      return z.NEVER
    }
  },
  z.object({
    label: z.string().exactOptional(),
    get next() {
      return NodeSchema.exactOptional()
    },
  }),
)

export type Node = z.infer<typeof NodeSchema>
