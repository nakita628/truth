import { type } from 'arktype'

export const SearchSchema = type({
  'page?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN
    return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
  }),
  'sort?': 'string',
})
  .narrow(
    (data) =>
      !type({
        page: type('unknown').narrow(
          (data) => typeof data !== 'number' || type('number >= 2').allows(data),
        ),
      }).allows(data) ||
      type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ sort: 'unknown' })
              .and(
                type('object').narrow(
                  (data, ctx) =>
                    (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                    ctx.mustBe('an object'),
                ),
              )
              .allows(data),
        )
        .allows(data),
  )
  .narrow(
    (data: unknown) =>
      !type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ cursor: 'unknown', page: 'unknown' }).allows(data),
        )
        .allows(data),
  )

export type Search = typeof SearchSchema.infer
