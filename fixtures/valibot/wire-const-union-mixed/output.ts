// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member

import * as v from 'valibot'

export const QuerySchema = v.object({
  level: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ const: '1' }, { const: 1 }, { type: 'boolean' }] }),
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
    ),
    1,
  ),
  rank: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ const: '1' }, { anyOf: [{ const: 1 }, { const: 2 }] }] }),
      v.union([
        v.literal('1'),
        v.union([
          v.pipe(
            v.unknown(),
            v.metadata({ anyOf: [{ const: 1 }, { const: 2 }] }),
            v.union([
              v.pipe(
                v.string(),
                v.regex(/^-?(?:0|[1-9]\d*)$/),
                v.metadata({ type: 'integer', enum: [1] }),
                v.transform((input) => globalThis.Number(input)),
                v.literal(1),
              ),
              v.pipe(
                v.string(),
                v.regex(/^-?(?:0|[1-9]\d*)$/),
                v.metadata({ type: 'integer', enum: [2] }),
                v.transform((input) => globalThis.Number(input)),
                v.literal(2),
              ),
            ]),
          ),
          v.literal(1),
        ]),
      ]),
    ),
    1,
  ),
  count: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ const: 'none' }, { const: '1' }, { type: 'integer' }] }),
      v.union([
        v.literal('none'),
        v.literal('1'),
        v.union([
          v.pipe(
            v.string(),
            v.regex(/^-?(?:0|[1-9]\d*)$/),
            v.metadata({ type: 'integer' }),
            v.transform((input) => globalThis.Number(input)),
            v.number(),
            v.safeInteger(),
          ),
          v.literal(1),
        ]),
      ]),
    ),
    1,
  ),
  flag: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ type: 'boolean' }, { const: 1 }] }),
      v.union([
        v.pipe(
          v.string(),
          v.metadata({ type: 'boolean' }),
          v.pipe(
            v.string(),
            v.regex(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i),
            v.transform((input) => /^(?:true|1|yes|on|y|enabled)$/i.test(input)),
          ),
        ),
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
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
