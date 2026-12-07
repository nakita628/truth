// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import * as v from 'valibot'

type _Query = {
  level?: '1' | 1 | 2
  flag?: 'true' | true
  ref?: _Level
  wrapped?: _Level
  union?: _Level | boolean
}

type _Level = '1' | 1 | 2

const Level: v.GenericSchema<unknown, _Level> = v.pipe(
  v.unknown(),
  v.metadata({ type: 'string', enum: ['1', 1, 2] }),
  v.transform((input) => (input === '2' ? 2 : input)),
  v.union([v.literal('1'), v.literal(1), v.literal(2)]),
)

export const Query: v.GenericSchema<unknown, _Query> = v.object({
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
  ref: v.optional(
    v.lazy(() => Level),
    1,
  ),
  wrapped: v.optional(
    v.lazy(() => Level),
    1,
  ),
  union: v.optional(
    v.union([
      v.lazy(() => Level),
      v.pipe(
        v.string(),
        v.metadata({ type: 'boolean' }),
        v.pipe(
          v.string(),
          v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
          v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
        ),
      ),
    ]),
    1,
  ),
})

export type QueryOutput = v.InferOutput<typeof Query>
