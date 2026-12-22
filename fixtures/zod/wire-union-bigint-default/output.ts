import * as z from 'zod'

export const QuerySchema = z.object({
  rank: z
    .union([z.literal('1'), z.coerce.bigint().pipe(z.literal(1n))])
    .default(1n)
    .exactOptional(),
  level: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(2),
      ),
      z.coerce.bigint().pipe(z.literal(1n)),
    ])
    .default(1n)
    .exactOptional(),
  size: z
    .union([z.string(), z.coerce.bigint().pipe(z.int64())])
    .default(5n)
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
