import * as v from 'valibot'

export const QuerySchema = v.object({
  rank: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ const: '1' }, { const: 1, format: 'int64' }] }),
      v.union([
        v.literal('1'),
        v.union([
          v.pipe(
            v.string(),
            v.metadata({ const: 1, format: 'int64' }),
            v.pipe(
              v.string(),
              v.regex(/^-?\d+$/),
              v.transform((input) => globalThis.BigInt(input)),
              v.literal(1n),
            ),
          ),
          v.literal(1n),
        ]),
      ]),
    ),
    1n,
  ),
  level: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ const: 2 }, { const: 1, format: 'int64' }] }),
      v.union([
        v.pipe(
          v.string(),
          v.regex(/^-?(?:0|[1-9]\d*)$/),
          v.metadata({ type: 'integer', enum: [2] }),
          v.transform((input) => globalThis.Number(input)),
          v.literal(2),
        ),
        v.pipe(
          v.string(),
          v.metadata({ const: 1, format: 'int64' }),
          v.pipe(
            v.string(),
            v.regex(/^-?\d+$/),
            v.transform((input) => globalThis.BigInt(input)),
            v.literal(1n),
          ),
        ),
      ]),
    ),
    '1',
  ),
  size: v.optional(
    v.pipe(
      v.unknown(),
      v.metadata({ anyOf: [{ type: 'string' }, { type: 'integer', format: 'int64' }] }),
      v.union([
        v.string(),
        v.union([
          v.pipe(
            v.string(),
            v.metadata({ type: 'integer', format: 'int64' }),
            v.pipe(
              v.string(),
              v.regex(/^-?\d+$/),
              v.transform((input) => globalThis.BigInt(input)),
              v.minValue(-9223372036854775808n),
              v.maxValue(9223372036854775807n),
            ),
          ),
          v.literal(5n),
        ]),
      ]),
    ),
    5n,
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
