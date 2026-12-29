import * as v from 'valibot'

export const HeadersSchema = v.object({
  'x-ids': v.exactOptional(
    v.pipe(
      v.unknown(),
      v.metadata({ type: 'array', items: { type: 'integer' } }),
      v.transform((input) => {
        if (typeof input !== 'string') return input
        const text = input
        return text === '' ? [] : text.split(',')
      }),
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
})

export type HeadersType = v.InferOutput<typeof HeadersSchema>
