// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"

import { scope, type } from 'arktype'

const $ = scope({
  Num: type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('1'),
  One: "'1'",
  Two: type('string')
    .pipe((data, ctx) => {
      const value = /^-?(?:0|[1-9]\d*)$/.test(data)
        ? globalThis.Number(data)
        : globalThis.Number.NaN
      return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
    })
    .to('2'),
  Word: type('string').narrow(
    (data, ctx) =>
      globalThis.Array.from(data).length >= 3 ||
      ctx.reject({
        code: 'minLength',
        rule: 3,
        actual: globalThis.String(globalThis.Array.from(data).length),
      }),
  ),
  Query: {
    'level?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [type("'1'"), $.type('Num')]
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
        branches ??= [$.type('One'), $.type('Num'), $.type('Two')]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
    'name?': 'One | Word',
  },
})

const types = $.export()

export const Query = types.Query

export type Query = typeof Query.infer
