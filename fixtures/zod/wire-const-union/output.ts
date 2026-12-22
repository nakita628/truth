// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ union member "1" is never read from the wire: its text "1" reads as the earlier member 1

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
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(2),
      ),
    ])
    .default(1)
    .exactOptional(),
  flag: z
    .union([z.literal('true'), z.stringbool().pipe(z.literal(true))])
    .default(true)
    .exactOptional(),
  mode: z
    .union([
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
      z.literal('1'),
    ])
    .exactOptional(),
})

export type Query = z.infer<typeof QuerySchema>
