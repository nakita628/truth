import * as z from 'zod'

const CountSchema = z.int()

const NameSchema = z.string()

export const FilterSchema = ((s) =>
  z.preprocess((val: z.input<typeof s>, ctx) => {
    if (typeof val !== 'string') return val
    try {
      return globalThis.JSON.parse(val)
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
      return z.NEVER
    }
  }, s))(z.object({ name: NameSchema.exactOptional(), count: CountSchema.exactOptional() }))

export type Filter = z.infer<typeof FilterSchema>
