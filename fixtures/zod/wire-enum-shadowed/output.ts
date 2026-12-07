// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import * as z from 'zod'

type _Query = {
  level?: '1' | 1 | 2
  flag?: 'true' | true
  ref?: _Level
  wrapped?: _Level
  union?: _Level | boolean
}

type _Level = '1' | 1 | 2

const Level: z.ZodType<_Level> = z.preprocess(
  (val) => (val === '2' ? 2 : val),
  z.union([z.literal('1'), z.literal(1), z.literal(2)]),
)

export const Query: z.ZodType<_Query> = z.object({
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
  ref: z
    .lazy(() => Level)
    .default(1)
    .exactOptional(),
  wrapped: z
    .lazy(() => Level)
    .default(1)
    .exactOptional(),
  union: z
    .union([z.lazy(() => Level), z.stringbool()])
    .default(1)
    .exactOptional(),
})

export type Query = z.infer<typeof Query>
