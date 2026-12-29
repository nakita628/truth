import * as z from 'zod'

const CountSchema = z.int()

const NameSchema = z.string()

export const FilterSchema = z.preprocess(
  (val, ctx) => {
    if (typeof val !== 'string') return val
    try {
      return globalThis.JSON.parse(val)
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
      return z.NEVER
    }
  },
  z.object({ name: NameSchema.exactOptional(), count: CountSchema.exactOptional() }),
)

export type Filter = z.infer<typeof FilterSchema>
