import * as z from 'zod'

export const SearchSchema = z.object({
  filter: ((s) =>
    z.preprocess((val: z.input<typeof s>, ctx) => {
      if (typeof val !== 'string') return val
      try {
        return globalThis.JSON.parse(val)
      } catch {
        ctx.addIssue({ code: 'custom', message: 'Invalid JSON', input: val })
        return z.NEVER
      }
    }, s))(z.object({ q: z.string().exactOptional() })).exactOptional(),
  page: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int(),
    )
    .exactOptional(),
})

export type Search = z.infer<typeof SearchSchema>
