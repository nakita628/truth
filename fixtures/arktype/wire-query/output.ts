import { type } from 'arktype'

export const Query = type('object')
  .pipe(
    (data) =>
      typeof data === 'object' && data !== null && !globalThis.Array.isArray(data)
        ? globalThis.Object.assign(globalThis.Object.create(null), data)
        : data,
    type({
      page: [
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('number.integer >= 1'),
        '=',
        '1',
      ],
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
      'sort?': type('string')
        .pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        })
        .to('1 | -1'),
      'level?': type('string')
        .pipe((data) => (data === '1' ? 1 : data === '2' ? 2 : data))
        .to("'none' | 1 | 2 | 'latest' | '3'"),
      'active?': type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)
        .pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))
        .to('true'),
      'limit?': type('unknown').pipe(
        (data) => (data === 'null' ? null : data),
        type(
          type('string').pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          }),
        ).or('null'),
      ),
      'cursor?': type('string')
        .pipe((data, ctx) =>
          /^-?\d+$/.test(data) ? globalThis.BigInt(data) : ctx.error('an integer'),
        )
        .narrow(
          (data, ctx) => (data >= 0n && data <= 18446744073709551615n) || ctx.mustBe('a uint64'),
        ),
      'offset?': type('string')
        .pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isFinite(value) ? value : ctx.error('a number')
        })
        .to('number >= 0'),
      'skip?': type('string')
        .pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        })
        .narrow((data: unknown) => data !== 0),
      'flag?': type('unknown').pipe((data, ctx) => {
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
      }),
      'constructor?': type('string').pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      }),
      'email?': type('string.trim').to('string.email'),
      'labels?': type('unknown').pipe(
        (data) => (data === 'null' ? null : data),
        type('unknown')
          .pipe((data) =>
            data === undefined || data === null || globalThis.Array.isArray(data) ? data : [data],
          )
          .to('string[] | null'),
      ),
    }),
  )
  .pipe((data) => ({ ...data }))

export type Query = typeof Query.infer
