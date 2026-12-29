import * as z from 'zod'

export const PayloadSchema = ((s) =>
  z.preprocess((val: z.input<typeof s>, ctx) => {
    if (typeof val !== 'string') return val
    try {
      return globalThis.JSON.parse(val)
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
      return z.NEVER
    }
  }, s))(z.object({ id: z.int(), tags: z.array(z.string()).exactOptional() }))

export type Payload = z.infer<typeof PayloadSchema>
