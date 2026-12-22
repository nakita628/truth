import { type } from 'arktype'

export const QuerySchema = type({
  'ratio?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(data)
      ? globalThis.Number(data)
      : globalThis.Number.NaN
    return globalThis.Number.isFinite(value) ? value : ctx.error('a number')
  }),
  'score?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isFinite(value) ? value : ctx.error('a number')
    })
    .to('number >= 1'),
  'id?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN
    return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
  }),
  'count?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('number.integer <= 9007199254740991'),
})

export type Query = typeof QuerySchema.infer
