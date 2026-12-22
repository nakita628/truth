// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import * as z from 'zod'

const LevelSchema = z.preprocess(
  (val) => (val === '2' ? 2 : val),
  z.union([z.literal('1'), z.literal(1), z.literal(2)]),
)

export const QuerySchema = z.object({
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
  ref: LevelSchema.default(1).exactOptional(),
  wrapped: LevelSchema.default(1).exactOptional(),
  union: z.union([LevelSchema, z.stringbool()]).default(1).exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
