// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import { scope, type } from 'arktype'

const $ = scope({
  NumSchema: type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('1'),
  OneSchema: "'1'",
  TwoSchema: type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('2'),
  WordSchema: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 3 ||
      ctx.reject({
        code: 'minLength',
        rule: 3,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  QuerySchema: {
    'level?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [type("'1'"), $.type('NumSchema')]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
    'rank?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [$.type('OneSchema'), $.type('NumSchema'), $.type('TwoSchema')]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
    'name?': 'OneSchema | WordSchema',
  },
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
