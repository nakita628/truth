// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member
// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import * as v from 'valibot'

export const Query = v.object({
  level: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ type: 'string', enum: ['1', 1, 2] }),
      v.transform((input) => (input === '2' ? 2 : input)),
      v.union([v.literal('1'), v.literal(1), v.literal(2)]),
    ),
    1,
  ),
  flag: v.optional(v.union([v.literal('true'), v.literal(true)]), true),
})

export type QueryOutput = v.InferOutput<typeof Query>
