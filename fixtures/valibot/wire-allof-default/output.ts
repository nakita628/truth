// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import * as v from 'valibot'

const LevelSchema = v.pipe(
  v.unknown(),
  v.metadata({ type: 'string', enum: ['1', 1, 2] }),
  v.transform((input) => (input === '2' ? 2 : input)),
  v.union([v.literal('1'), v.literal(1), v.literal(2)]),
)

export const QuerySchema = v.object({
  page: v.pipe(
    v.optional(
      v.pipe(
        v.string(),
        v.metadata({ allOf: [{ type: 'integer', minimum: 1 }] }),
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', minimum: 1 }),
          v.transform((input) => globalThis.Number(input)),
          v.number(),
          v.safeInteger(),
          v.minValue(1),
        ),
      ),
      '1',
    ),
    v.metadata({ default: 1 }),
  ),
  level: v.optional(LevelSchema, 1),
})

export type Query = v.InferOutput<typeof QuerySchema>
