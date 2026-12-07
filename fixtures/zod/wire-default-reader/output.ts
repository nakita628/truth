import * as z from 'zod'

type _Query = { count?: _Count; limit?: number; page?: number; ids?: number[] }

type _Count = number

const Count: z.ZodType<_Count> = z.int()

export const Query: z.ZodType<_Query> = z.object({
  count: z
    .lazy(() => Count)
    .default(1)
    .exactOptional(),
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

export type Query = z.infer<typeof Query>
