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
  QuerySchema: {
    'level?': (() => {
      let branches: readonly ((data: unknown) => unknown)[] | undefined
      return type('unknown').pipe((data, ctx): unknown => {
        branches ??= [
          $.type('OneSchema'),
          type('string')
            .pipe((data, ctx) => {
              const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                ? globalThis.Number(data)
                : globalThis.Number.NaN
              return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
            })
            .to('1'),
        ]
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
        branches ??= [
          type("'1'"),
          $.type('NumSchema'),
          type('string')
            .pipe((data, ctx) => {
              const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                ? globalThis.Number(data)
                : globalThis.Number.NaN
              return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
            })
            .to('2'),
        ]
        for (const branch of branches) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      })
    })(),
    'mode?': type('unknown').pipe((data, ctx) => {
      for (const branch of [
        type("'1'"),
        type('string')
          .pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          })
          .to('1'),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    }),
    'flag?': type('unknown').pipe((data, ctx) => {
      for (const branch of [
        type("'true'"),
        type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i)
          .pipe((data) => /^(?:true|1|yes|on|y|enabled)$/i.test(data))
          .to('true'),
      ]) {
        const out = branch(data)
        if (!(out instanceof type.errors)) return out
      }
      return ctx.error('one of the members')
    }),
  },
})

const types = $.export()

export const QuerySchema = types.QuerySchema

export type Query = typeof QuerySchema.infer
