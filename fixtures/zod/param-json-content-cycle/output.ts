import * as z from 'zod'

const FilterSchema = z.object({
  x: z.string().exactOptional(),
  get back() {
    return SearchSchema.exactOptional()
  },
})

export const SearchSchema = z.object({
  filter: z
    .preprocess((val, ctx) => {
      if (typeof val !== 'string') return val
      try {
        return globalThis.JSON.parse(val)
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
        return z.NEVER
      }
    }, FilterSchema)
    .exactOptional(),
  q: z.string().exactOptional(),
})

export type Search = z.infer<typeof SearchSchema>
