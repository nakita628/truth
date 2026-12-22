import { type } from 'arktype'

export const IdsSchema = type('unknown').pipe(
  (data) => {
    if (typeof data !== 'string') return data
    const text = data
    return text === '' ? [] : text.split(',')
  },
  type('unknown').pipe(
    (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
    type(
      type(
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
      ).array(),
    ).and(type('unknown[] >= 1')),
  ),
)

export type Ids = typeof IdsSchema.infer
