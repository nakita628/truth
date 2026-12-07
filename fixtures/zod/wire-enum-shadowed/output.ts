// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member
// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import * as z from 'zod'

export const Query = z.object({
  level: z
    .preprocess(
      (val) => (val === '2' ? 2 : val),
      z.union([z.literal('1'), z.literal(1), z.literal(2)]),
    )
    .default(1)
    .exactOptional(),
  flag: z
    .union([z.literal('true'), z.literal(true)])
    .default(true)
    .exactOptional(),
})

export type Query = z.infer<typeof Query>
