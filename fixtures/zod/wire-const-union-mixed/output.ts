// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member

import * as z from 'zod'

export const QuerySchema = z.object({
  level: z
    .union([
      z.literal('1'),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
      z.stringbool(),
    ])
    .default(1)
    .exactOptional(),
  rank: z
    .union([
      z.literal('1'),
      z.union([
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
    ])
    .default(1)
    .exactOptional(),
  count: z
    .union([
      z.literal('none'),
      z.literal('1'),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.number().int(),
      ),
    ])
    .default(1)
    .exactOptional(),
  flag: z
    .union([
      z.stringbool(),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
    ])
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
