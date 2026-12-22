// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import * as v from 'valibot'

const NumSchema = v.pipe(
  v.string(),
  v.regex(/^-?(?:0|[1-9]\d*)$/),
  v.metadata({ type: 'integer', enum: [1] }),
  v.transform((input) => globalThis.Number(input)),
  v.literal(1),
)

const OneSchema = v.literal('1')

export const QuerySchema = v.object({
  level: v.optional(
    v.union([
      OneSchema,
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
      v.union([NumSchema, v.literal(1)]),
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

export type Query = v.InferOutput<typeof QuerySchema>
