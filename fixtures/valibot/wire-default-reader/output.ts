import * as v from 'valibot'

const CountSchema = v.pipe(v.number(), v.integer())

export const QuerySchema = v.object({
  count: v.optional(CountSchema, 1),
  limit: v.optional(v.pipe(v.number(), v.integer()), 10),
  page: v.pipe(
    v.optional(
      v.pipe(
        v.string(),
        v.regex(/^-?(?:0|[1-9]\d*)$/),
        v.metadata({ type: 'integer' }),
        v.transform((input) => globalThis.Number(input)),
        v.number(),
        v.safeInteger(),
      ),
      '1',
    ),
    v.metadata({ default: 1 }),
  ),
  ids: v.pipe(
    v.optional(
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
      ['1', '2'],
    ),
    v.metadata({ default: [1, 2] }),
  ),
})

export type Query = v.InferOutput<typeof QuerySchema>
