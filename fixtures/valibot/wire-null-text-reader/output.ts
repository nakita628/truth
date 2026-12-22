import * as v from 'valibot'

const TextSchema = v.pipe(
  v.string(),
  v.regex(/^-?(?:0|[1-9]\d*)$/),
  v.metadata({ type: 'integer' }),
  v.transform((input) => globalThis.Number(input)),
  v.number(),
  v.safeInteger(),
)

export const QuerySchema = v.object({
  count: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.transform((input) => (input === 'null' ? null : input)),
      v.nullable(TextSchema),
    ),
  ),
  ids: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.metadata({ type: ['array', 'null'], items: { type: 'integer' } }),
      v.transform((input) => (input === 'null' ? null : input)),
      v.nullable(
        v.pipe(
          v.unknown(),
          v.transform((input) =>
            input === undefined || globalThis.Array.isArray(input) ? input : [input],
          ),
          v.array(
            v.pipe(
              v.string(),
              v.regex(/^-?(?:0|[1-9]\d*)$/),
              v.metadata({ type: 'integer' }),
              v.transform((input) => globalThis.Number(input)),
              v.number(),
              v.safeInteger(),
            ),
          ),
        ),
      ),
    ),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
