// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import * as v from 'valibot'

type _Query = { level?: _One | 1; rank?: '1' | _Num | 2; mode?: '1' | 1; flag?: 'true' | true }

type _Num = 1

type _One = '1'

const Num: v.GenericSchema<unknown, _Num> = v.pipe(
  v.string(),
  v.regex(/^-?(?:0|[1-9]\d*)$/),
  v.metadata({ type: 'integer', enum: [1] }),
  v.transform((input) => globalThis.Number(input)),
  v.literal(1),
)

const One: v.GenericSchema<unknown, _One> = v.literal('1')

export const Query: v.GenericSchema<unknown, _Query> = v.object({
  level: v.optional(
    v.union([
      v.lazy(() => One),
      v.union([
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', enum: [1] }),
          v.transform((input) => globalThis.Number(input)),
          v.literal(1),
        ),
        v.literal(1),
      ]),
    ]),
    1,
  ),
  rank: v.optional(
    v.union([
      v.literal('1'),
      v.union([v.lazy(() => Num), v.literal(1)]),
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer', enum: [2] }),
        v.transform((input) => globalThis.Number(input)),
        v.literal(2),
      ),
    ]),
    1,
  ),
  mode: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ enum: ['1'] }, { const: 1 }] }),
      v.union([
        v.literal('1'),
        v.union([
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer', enum: [1] }),
            v.transform((input) => globalThis.Number(input)),
            v.literal(1),
          ),
          v.literal(1),
        ]),
      ]),
    ),
    1,
  ),
  flag: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ oneOf: [{ const: 'true' }, { enum: [true] }] }),
      v.union([
        v.literal('true'),
        v.union([
          v.pipe(
            v.string(),
            v.metadata({ enum: [true] }),
            v.pipe(
              v.string(),
              v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
              v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
              v.literal(true),
            ),
          ),
          v.literal(true),
        ]),
      ]),
    ),
    true,
  ),
})

export type QueryOutput = v.InferOutput<typeof Query>
