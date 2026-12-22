import { type } from 'arktype'

export const FilterSchema = type('unknown').pipe(
  (data) => {
    if (typeof data !== 'object' || data === null || globalThis.Array.isArray(data)) return data
    const out = globalThis.Object.entries(data).reduce<{ [k: string]: unknown }>(
      (acc, [key, value]) => {
        const name = /^[^[\]]+\[([^\]]+)\]$/u.exec(key)?.[1]
        return name === undefined ? acc : { ...acc, [name]: value }
      },
      {},
    )
    return globalThis.Object.keys(out).length > 0 ? out : data
  },
  type({
    age: type('string').pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    }),
    'name?': 'string',
  }),
)

export type Filter = typeof FilterSchema.infer
