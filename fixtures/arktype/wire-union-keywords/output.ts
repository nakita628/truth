import { type } from 'arktype'

export const QuerySchema = type({
  'count?': type('unknown')
    .pipe((data, ctx) => {
      for (const branch of [
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('number.integer >= 1'),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    })
    .narrow((data: unknown) => (typeof data !== 'number' && typeof data !== 'bigint') || data <= 5),
  'rank?': type('unknown')
    .pipe((data, ctx) => {
      for (const branch of [
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('number.integer >= 1'),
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
      (data: unknown, ctx) =>
        (typeof data !== 'number' && typeof data !== 'bigint') ||
        data <= 5 ||
        ctx.mustBe('five at most'),
    ),
  'code?': type('unknown')
    .pipe((data, ctx) => {
      for (const branch of [
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
        type('string'),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    })
    .narrow((data: unknown) => typeof data !== 'string' || globalThis.Array.from(data).length <= 3),
  'level?': type('unknown')
    .pipe((data, ctx) => {
      for (const branch of [
        type('string').pipe((data, ctx) => {
          const value = /^-?(?:0|[1-9]\d*)$/.test(data)
            ? globalThis.Number(data)
            : globalThis.Number.NaN
          return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
        }),
        type('string'),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    })
    .narrow((data: unknown) => (typeof data !== 'number' && typeof data !== 'bigint') || data <= 5),
})

export type Query = typeof QuerySchema.infer
