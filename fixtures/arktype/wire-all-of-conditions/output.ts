import { type } from 'arktype'

export const FilterSchema = type({
  'page?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .narrow((data: unknown) => data !== 3),
  'size?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .narrow((data: unknown) => data !== 3)
    .narrow(
      (data: unknown) =>
        !type('number.integer >= 10').allows(data) || type('number.integer % 5').allows(data),
    ),
  'from?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('number.integer >= 2')
    .narrow((data: unknown) => data !== 5)
    .narrow(
      (data: unknown) =>
        !type('number.integer >= 10').allows(data) || type('number.integer % 5').allows(data),
    ),
  'id?': type('string')
    .pipe((data, ctx) => (/^-?\d+$/.test(data) ? globalThis.BigInt(data) : ctx.error('an integer')))
    .narrow((data) => data >= -9223372036854775808n && data <= 9223372036854775807n)
    .narrow(
      (data: unknown) =>
        !type('bigint')
          .narrow(
            (data, ctx) => data <= globalThis.BigInt(2) || ctx.reject({ code: 'max', rule: 2 }),
          )
          .allows(data),
    ),
  'level?': type('unknown')
    .pipe((data, ctx) => {
      for (const branch of [
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
        type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
          /^(?:true|1|yes|on|y|enabled)$/i.test(data),
        ),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    })
    .narrow(
      (data: unknown) =>
        !type(
          type('unknown').narrow(
            (data: unknown) =>
              !type('unknown')
                .narrow((data) => typeof data !== 'number' || type('number % 5').allows(data))
                .allows(data),
          ),
        )
          .and(
            type('unknown').narrow(
              (data) => (typeof data !== 'number' && typeof data !== 'bigint') || data >= 10,
            ),
          )
          .allows(data),
    ),
  'tags?': type('unknown')
    .pipe(
      (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      type(
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
      ).array(),
    )
    .narrow(
      (data: unknown) =>
        !type('unknown')
          .narrow(
            (data) =>
              !globalThis.Array.isArray(data) ||
              type('unknown[]')
                .narrow((data: unknown[]) => data.some((item) => type('3').allows(item)))
                .allows(data),
          )
          .allows(data),
    ),
})

export type Filter = typeof FilterSchema.infer
