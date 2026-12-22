import * as v from 'valibot'

export const FilterSchema = v.pipe(
  v.unknown(),
  v.metadata({
    title: 'Filter',
    type: 'object',
    properties: { age: { type: 'integer' }, name: { type: 'string' } },
    required: ['age'],
  }),
  v.transform((input) => {
    if (typeof input !== 'object' || input === null || globalThis.Array.isArray(input)) return input
    const out = globalThis.Object.entries(input).reduce<{ [k: string]: unknown }>(
      (acc, [key, value]) => {
        const name = /^[^[\]]+\[([^\]]+)\]$/u.exec(key)?.[1]
        return name === undefined ? acc : { ...acc, [name]: value }
      },
      {},
    )
    return globalThis.Object.keys(out).length > 0 ? out : input
  }),
  v.object({
    age: v.pipe(
      v.string(),
      v.regex(/^-?(?:0|[1-9]\d*)$/),
      v.metadata({ type: 'integer' }),
      v.transform((input) => globalThis.Number(input)),
      v.number(),
      v.safeInteger(),
    ),
    name: v.exactOptional(v.string()),
  }),
)

export type Filter = v.InferOutput<typeof FilterSchema>
