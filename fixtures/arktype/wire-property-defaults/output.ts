// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import { type } from 'arktype'

export const Query = type({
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
  ratio: [
    type('string').pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isFinite(value) ? value : ctx.error('a number')
    }),
    '=',
    '0.5',
  ],
  active: [
    type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
      /^(?:true|1|yes|on|y|enabled)$/i.test(data),
    ),
    '=',
    'true',
  ],
  sort: ["'asc' | 'desc'", '=', 'asc'],
  total: [
    type('string')
      .pipe((data, ctx) =>
        /^-?\d+$/.test(data) ? globalThis.BigInt(data) : ctx.error('an integer'),
      )
      .narrow(
        (data, ctx) =>
          (data >= -9223372036854775808n && data <= 9223372036854775807n) || ctx.mustBe('an int64'),
      ),
    '=',
    '5',
  ],
  'level?': type('unknown').pipe((data, ctx) => {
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
  }),
  'mixed?': "'1' | 1",
  'tags?': type('unknown')
    .pipe((data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]))
    .to('string[]'),
})

export type Query = typeof Query.infer
