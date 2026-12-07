import { scope, type } from 'arktype'

const types = scope({
  Count: 'number.integer',
  Query: {
    'count?': 'Count',
    'limit?': type('string').pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    }),
    'page?': type('string').pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    }),
    'ids?': type('unknown').pipe(
      (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      type(
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
      ).array(),
    ),
  },
}).export()

export const Query = types.Query

export type Query = typeof Query.infer
