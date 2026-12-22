// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import * as z from 'zod'

const LevelSchema = z.preprocess(
  (val) => (val === '2' ? 2 : val),
  z.union([z.literal('1'), z.literal(1), z.literal(2)]),
)

export const QuerySchema = z.object({
  page: z
    .preprocess(
      (val) =>
        typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
      z.number().int().min(1),
    )
    .default(1)
    .exactOptional(),
  level: LevelSchema.default(1).exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
