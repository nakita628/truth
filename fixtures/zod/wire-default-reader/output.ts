import * as z from 'zod'

const CountSchema = z.int()

export const QuerySchema = z.object({
  count: CountSchema.default(1).exactOptional(),
  limit: z.int().default(10).exactOptional(),
  page: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int(),
    )
    .default(1)
    .exactOptional(),
  ids: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.array(
        z.preprocess(
          (val) =>
            typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
              ? globalThis.Number(val)
              : val,
          z.number().int(),
        ),
      ),
    )
    .default([1, 2])
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
