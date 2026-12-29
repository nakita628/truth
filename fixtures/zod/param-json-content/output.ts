import * as z from 'zod'

export const PayloadSchema = z.preprocess(
  (val, ctx) => {
    if (typeof val !== 'string') return val
    try {
      return globalThis.JSON.parse(val)
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
      return z.NEVER
    }
  },
  z.object({ id: z.int(), tags: z.array(z.string()).exactOptional() }),
)

export type Payload = z.infer<typeof PayloadSchema>
