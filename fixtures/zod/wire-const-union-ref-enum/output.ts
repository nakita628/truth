// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import * as z from 'zod'

type _Query = { level?: _One | 1; rank?: '1' | _Num | 2; mode?: '1' | 1; flag?: 'true' | true }

type _Num = 1

type _One = '1'

const Num: z.ZodType<_Num> = z.preprocess(
  (val) =>
    typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
  z.literal(1),
)

const One: z.ZodType<_One> = z.literal('1')

export const Query: z.ZodType<_Query> = z.object({
  level: z
    .union([
      z.lazy(() => One),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
    ])
    .default(1)
    .exactOptional(),
  rank: z
    .union([
      z.literal('1'),
      z.lazy(() => Num),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(2),
      ),
    ])
    .default(1)
    .exactOptional(),
  mode: z
    .union([
      z.literal('1'),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
    ])
    .default(1)
    .exactOptional(),
  flag: z
    .union([z.literal('true'), z.stringbool().pipe(z.literal(true))])
    .default(true)
    .exactOptional(),
})

export type Query = z.infer<typeof Query>
