import * as v from 'valibot'

type _Query = { count?: _Count; limit?: number; page?: number; ids?: number[] }

type _Count = number

const Count: v.GenericSchema<unknown, _Count> = v.pipe(v.number(), v.integer())

export const Query: v.GenericSchema<unknown, _Query> = v.object({
  count: v.optional(
    v.lazy(() => Count),
    1,
  ),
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

export type QueryOutput = v.InferOutput<typeof Query>
