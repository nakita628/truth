import { type } from 'arktype'

export const SearchSchema = type({
  'filter?': ((s) =>
    type('unknown')
      .as<typeof s.inferIn>()
      .pipe((data, ctx) => {
        if (typeof data !== 'string') return data
        try {
          return globalThis.JSON.parse(data)
        } catch {
          return ctx.error('JSON text')
        }
      })
      .to(s))(
    type({ 'q?': 'string' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  ),
  'page?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN
    return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
  }),
})

export type Search = typeof SearchSchema.infer
