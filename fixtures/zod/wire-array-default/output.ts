// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import * as z from 'zod'

type _Query = {
  levels?: ('1' | 1 | 2)[]
  flags?: ('true' | true | 'a')[]
  refs?: _Level[]
  pair?: unknown[]
}

type _Level = '1' | 1 | 2

const Level: z.ZodType<_Level> = z.preprocess(
  (val) => (val === '2' ? 2 : val),
  z.union([z.literal('1'), z.literal(1), z.literal(2)]),
)

export const Query: z.ZodType<_Query> = z.object({
  levels: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.array(
        z.union([
          z.literal('1'),
          z.preprocess(
            (val) =>
              typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
                ? globalThis.Number(val)
                : val,
            z.literal(1),
          ),
          z.preprocess(
            (val) =>
              typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
                ? globalThis.Number(val)
                : val,
            z.literal(2),
          ),
        ]),
      ),
    )
    .default([1, 2])
    .exactOptional(),
  flags: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.array(z.union([z.literal('true'), z.literal(true), z.literal('a')])),
    )
    .default([true, 'a'])
    .exactOptional(),
  refs: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.array(z.lazy(() => Level)),
    )
    .default([1])
    .exactOptional(),
  pair: z
    .preprocess(
      (val) => (val === undefined || globalThis.Array.isArray(val) ? val : [val]),
      z.tuple([
        z.union([z.literal('1'), z.literal(1)]),
        z.preprocess(
          (val) =>
            typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val)
              ? globalThis.Number(val)
              : val,
          z.number().int(),
        ),
      ]),
    )
    .default([1, 1])
    .exactOptional(),
})

export type Query = z.infer<typeof Query>
