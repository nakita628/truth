// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier boolean member

import { type } from 'arktype'

export const QuerySchema = type({
  'level?': type('unknown').pipe((data, ctx) => {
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
      type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
        /^(?:true|1|yes|on|y|enabled)$/i.test(data),
      ),
    ]) {
      const out = branch(data)
      if (!(out instanceof type.errors)) return out
    }
    return ctx.error('one of the members')
  }),
  'rank?': type('unknown').pipe((data, ctx) => {
    for (const branch of [
      type("'1'"),
      type('unknown').pipe((data, ctx) => {
        for (const branch of [
          type('string')
            .pipe((data, ctx) => {
              const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                ? globalThis.Number(data)
                : globalThis.Number.NaN
              return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
            })
            .to('1'),
          type('string')
            .pipe((data, ctx) => {
              const value = /^-?(?:0|[1-9]\d*)$/.test(data)
                ? globalThis.Number(data)
                : globalThis.Number.NaN
              return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
            })
            .to('2'),
        ]) {
          const out = branch(data)
          if (!(out instanceof type.errors)) return out
        }
        return ctx.error('one of the members')
      }),
    ]) {
      const out = branch(data)
      if (!(out instanceof type.errors)) return out
    }
    return ctx.error('one of the members')
  }),
  'count?': type('unknown').pipe((data, ctx) => {
    for (const branch of [
      type("'none'"),
      type("'1'"),
      type('string').pipe((data, ctx) => {
        const value = /^-?(?:0|[1-9]\d*)$/.test(data)
          ? globalThis.Number(data)
          : globalThis.Number.NaN
        return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
      }),
    ]) {
      const out = branch(data)
      if (!(out instanceof type.errors)) return out
    }
    return ctx.error('one of the members')
  }),
  'flag?': type('unknown').pipe((data, ctx) => {
    for (const branch of [
      type(/^(?:true|1|yes|on|y|enabled|false|0|no|off|n|disabled)$/i).pipe((data) =>
        /^(?:true|1|yes|on|y|enabled)$/i.test(data),
      ),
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
})

export type Query = typeof QuerySchema.infer
