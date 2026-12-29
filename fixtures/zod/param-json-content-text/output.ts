import * as z from 'zod'

export const QuerySchema = z.preprocess((val, ctx) => {
  if (typeof val !== 'string') return val
  try {
    return globalThis.JSON.parse(val)
  } catch {
    ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
    return z.NEVER
  }
}, z.string())

export type Query = z.infer<typeof QuerySchema>
