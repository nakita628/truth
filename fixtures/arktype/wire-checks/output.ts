import { type } from 'arktype'

export const QuerySchema = type({
  'page?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .narrow((data: unknown) => !type('number.integer <= 2').allows(data)),
  'size?': type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .narrow(
      (data: unknown, ctx) =>
        !type('number.integer >= 10').allows(data) ||
        type('number.integer % 5').allows(data) ||
        ctx.mustBe('step of 5'),
    ),
  'tags?': type('unknown')
    .pipe((data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]))
    .to('string[]')
    .narrow((data: unknown) => !type('unknown[]').and(type('unknown[] <= 1')).allows(data)),
  'ids?': type('unknown').pipe(
    (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
    type(
      type('string').pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      }),
    )
      .array()
      .narrow((data: unknown[]) => data.some((item) => type('number.integer >= 5').allows(item))),
  ),
  'limit?': type('unknown')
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
    .narrow((data: unknown) => data !== 0),
  'from?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN
    return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
  }),
  'to?': type('string').pipe((data, ctx) => {
    const value = /^-?(?:0|[1-9]\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN
    return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
  }),
}).narrow(
  (data) =>
    !globalThis.Object.hasOwn(data, 'from') || type({ 'to?': 'number.integer >= 5' }).allows(data),
)

export type Query = typeof QuerySchema.infer
