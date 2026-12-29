import * as z from 'zod'

export const IdsSchema = ((s) =>
  z.preprocess(
    (val: z.input<typeof s>) => ((val as unknown) === '' ? undefined : val),
    z.preprocess((val, ctx) => {
      if (typeof val !== 'string') return val
      try {
        return globalThis.JSON.parse(val)
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
        return z.NEVER
      }
    }, s),
  ))(z.array(z.int()))

export type Ids = z.infer<typeof IdsSchema>
