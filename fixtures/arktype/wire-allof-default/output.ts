// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member

import { scope, type } from 'arktype'

const types = scope({
  Level: type('string')
    .pipe((data) => (data === '2' ? 2 : data))
    .to("'1' | 1 | 2"),
  Query: {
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
    'level?': 'Level',
  },
}).export()

export const Query = types.Query

export type Query = typeof Query.infer
