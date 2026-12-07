// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
// ⚠️ union member 1 is never read from the wire: its text "1" reads as the earlier member "1"
// ⚠️ enum member true is never read from the wire: its text "true" reads as the string member

import { scope, type } from 'arktype'

const types = scope({
  Level: type('string')
    .pipe((data) => (data === '2' ? 2 : data))
    .to("'1' | 1 | 2"),
  Query: {
    'levels?': type('unknown').pipe(
      (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      type(
        type('unknown').pipe((data, ctx) => {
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
      ).array(),
    ),
    'flags?': [
      [
        'unknown',
        '=>',
        (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      ],
      '|>',
      ["'true' | true | 'a'", '[]'],
    ],
    'refs?': [
      [
        'unknown',
        '=>',
        (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      ],
      '|>',
      'Level[]',
    ],
    'pair?': [
      [
        'unknown',
        '=>',
        (data) => (data === undefined || globalThis.Array.isArray(data) ? data : [data]),
      ],
      '|>',
      [
        ["'1' | 1", '?'],
        [
          type('string').pipe((data, ctx) => {
            const value = /^-?(?:0|[1-9]\d*)$/.test(data)
              ? globalThis.Number(data)
              : globalThis.Number.NaN
            return globalThis.Number.isSafeInteger(value) ? value : ctx.error('an integer')
          }),
          '?',
        ],
        '...',
        'unknown[]',
      ],
    ],
  },
}).export()

export const Query = types.Query

export type Query = typeof Query.infer
